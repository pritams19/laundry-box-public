import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { useUsers } from '@/hooks/usePaginatedData';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { usersService, User } from '@/lib/api/users.service';
import { Plus, Search, UserCog, Shield, User as UserIcon, Trash2, Edit2, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const Users = () => {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Create form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'staff'>('staff');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Create form errors
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [addressError, setAddressError] = useState('');

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editRole, setEditRole] = useState<'admin' | 'staff'>('staff');
  const [editIsActive, setEditIsActive] = useState(true);

  // Edit form errors
  const [editNameError, setEditNameError] = useState('');
  const [editEmailError, setEditEmailError] = useState('');
  const [editPhoneError, setEditPhoneError] = useState('');
  const [editAddressError, setEditAddressError] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  // Password reset state
  const [isPasswordResetOpen, setIsPasswordResetOpen] = useState(false);
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetUserName, setResetUserName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
    if (!loading && user && !isAdmin) {
      navigate('/dashboard');
      toast.error('Access denied. Admin only.');
    }
  }, [user, loading, isAdmin, navigate]);

  // Memoize active users list
  const users = useMemo(() => {
    return (data || []).filter(u => u.isActive);
  }, [data]);

  // Show error toast when query fails
  useEffect(() => {
    if (isError) {
      toast.error('Failed to load users');
    }
  }, [isError]);

  const handleCreateUser = async () => {
    // Reset errors
    setUsernameError('');
    setPasswordError('');
    setNameError('');
    setEmailError('');
    setPhoneError('');
    setAddressError('');

    // Validate username
    if (!username) {
      setUsernameError('Username is required');
      return;
    }
    if (username.length < 3) {
      setUsernameError('Username must be at least 3 characters');
      return;
    }
    if (username.length > 50) {
      setUsernameError('Username must be at most 50 characters');
      return;
    }

    // Validate password
    if (!password) {
      setPasswordError('Password is required');
      return;
    }
    if (password.length < 10) {
      setPasswordError('Password must be at least 10 characters');
      return;
    }

    // Validate name
    if (!name) {
      setNameError('Name is required');
      return;
    }
    if (name.length > 100) {
      setNameError('Name must be at most 100 characters');
      return;
    }

    // Validate email (if provided)
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setEmailError('Invalid email format');
        return;
      }
    }

    // Validate phone (if provided)
    if (phone) {
      if (phone.length < 10) {
        setPhoneError('Phone number is too short');
        return;
      }
      if (phone.length > 20) {
        setPhoneError('Phone number is too long');
        return;
      }
    }

    // Validate address (if provided)
    if (address && address.length > 255) {
      setAddressError('Address is too long');
      return;
    }

    try {
      const newUser = await usersService.create({
        username,
        password,
        name,
        role,
        email: email || undefined,
        phoneNumber: phone || undefined,
        address: address || undefined,
      });
      toast.success('User created successfully');
      setIsDialogOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (error) {
      toast.error((error as Error).message || 'Failed to create user');
    }
  };

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setName('');
    setRole('staff');
    setEmail('');
    setPhone('');
    setAddress('');
    setUsernameError('');
    setPasswordError('');
    setNameError('');
    setEmailError('');
    setPhoneError('');
    setAddressError('');
  };

  const handleEditUser = (userItem: User) => {
    setEditingUser(userItem);
    setEditName(userItem.name);
    setEditEmail(userItem.email || '');
    setEditPhone(userItem.phoneNumber || '');
    setEditAddress(userItem.address || '');
    setEditRole(userItem.role);
    setEditIsActive(userItem.isActive);
    setEditNameError('');
    setEditEmailError('');
    setEditPhoneError('');
    setEditAddressError('');
    setIsEditDialogOpen(true);
  };

  const handleUpdateUser = async () => {
    // Reset errors
    setEditNameError('');
    setEditEmailError('');
    setEditPhoneError('');
    setEditAddressError('');

    // Validate name
    if (!editName) {
      setEditNameError('Name is required');
      return;
    }
    if (editName.length > 100) {
      setEditNameError('Name must be at most 100 characters');
      return;
    }

    // Validate email (if provided)
    if (editEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editEmail)) {
        setEditEmailError('Invalid email format');
        return;
      }
    }

    // Validate phone (if provided)
    if (editPhone) {
      if (editPhone.length < 10) {
        setEditPhoneError('Phone number is too short');
        return;
      }
      if (editPhone.length > 20) {
        setEditPhoneError('Phone number is too long');
        return;
      }
    }

    // Validate address (if provided)
    if (editAddress && editAddress.length > 255) {
      setEditAddressError('Address is too long');
      return;
    }

    if (!editingUser) return;

    try {
      const updatedUser = await usersService.updateProfile(editingUser.id, {
        name: editName,
        email: editEmail || undefined,
        phoneNumber: editPhone || undefined,
        address: editAddress || undefined,
        isActive: editIsActive,
      });
      toast.success('User updated successfully');
      setIsEditDialogOpen(false);
      setEditingUser(null);
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update user');
    }
  };

  const handleAssignRole = async (userId: string, role: 'admin' | 'staff') => {
    try {
      const updatedUser = await usersService.updateProfile(userId, { isActive: true });
      toast.success('Role updated successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (error) {
      toast.error((error as Error).message || 'Failed to update role');
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUserToDelete(userId);
    setDeleteConfirmOpen(true);
  };

  const handleOpenPasswordReset = (userId: string, userName: string) => {
    setResetUserId(userId);
    setResetUserName(userName);
    setNewPassword('');
    setConfirmPassword('');
    setNewPasswordError('');
    setConfirmPasswordError('');
    setIsPasswordResetOpen(true);
  };

  const handleResetPassword = async () => {
    // Reset errors
    setNewPasswordError('');
    setConfirmPasswordError('');

    // Validate new password
    if (!newPassword) {
      setNewPasswordError('Password is required');
      return;
    }
    if (newPassword.length < 10) {
      setNewPasswordError('Password must be at least 10 characters');
      return;
    }

    // Validate confirm password
    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password');
      return;
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      return;
    }

    if (!resetUserId) return;

    try {
      await usersService.updatePassword(resetUserId, { newPassword: newPassword });
      toast.success('Password reset successfully');
      setIsPasswordResetOpen(false);
      setResetUserId(null);
      setResetUserName('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error((error as Error).message || 'Failed to reset password');
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await usersService.delete(userToDelete);
      toast.success('User deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (error) {
      toast.error((error as Error).message || 'Failed to delete user');
    } finally {
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading || isLoading) {
    return (
      <DashboardLayout>
        <TableSkeleton />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Users</h1>
            <p className="text-muted-foreground">Manage staff and admin accounts</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" />
                New User
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New User</DialogTitle>
                <DialogDescription>Add a new staff or admin user</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Username *</Label>
                  <Input 
                    value={username} 
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setUsernameError('');
                    }} 
                    placeholder="Username"
                    className={usernameError ? 'border-destructive' : ''}
                  />
                  {usernameError && <p className="text-sm text-destructive">{usernameError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Password * (min 10 characters)</Label>
                  <Input 
                    type="password" 
                    value={password} 
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError('');
                    }} 
                    placeholder="Password"
                    className={passwordError ? 'border-destructive' : ''}
                  />
                  {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input 
                    value={name} 
                    onChange={(e) => {
                      setName(e.target.value);
                      setNameError('');
                    }} 
                    placeholder="Full name"
                    className={nameError ? 'border-destructive' : ''}
                  />
                  {nameError && <p className="text-sm text-destructive">{nameError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as 'admin' | 'staff')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input 
                    type="email" 
                    value={email} 
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError('');
                    }} 
                    placeholder="email@example.com"
                    className={emailError ? 'border-destructive' : ''}
                  />
                  {emailError && <p className="text-sm text-destructive">{emailError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input 
                    value={phone} 
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setPhoneError('');
                    }} 
                    placeholder="Phone number"
                    className={phoneError ? 'border-destructive' : ''}
                  />
                  {phoneError && <p className="text-sm text-destructive">{phoneError}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input 
                    value={address} 
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setAddressError('');
                    }} 
                    placeholder="Address"
                    className={addressError ? 'border-destructive' : ''}
                  />
                  {addressError && <p className="text-sm text-destructive">{addressError}</p>}
                </div>
                <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleCreateUser}>
                  Create User
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((userItem) => (
            <Card key={userItem.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
                      userItem.role === 'admin' ? 'bg-accent' : 'bg-muted'
                    }`}>
                      {userItem.role === 'admin' ? (
                        <Shield className="h-6 w-6 text-accent-foreground" />
                      ) : (
                        <UserIcon className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{userItem.name}</CardTitle>
                      <CardDescription className="text-xs">{userItem.username}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Email:</span> {userItem.email || 'N/A'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium">Phone:</span> {userItem.phoneNumber || 'N/A'}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Current Role:</span>
                  {userItem.role ? (
                    <Badge variant={userItem.role === 'admin' ? 'default' : 'secondary'} className="capitalize">
                      {userItem.role}
                    </Badge>
                  ) : (
                    <Badge variant="outline">No Role</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <Badge variant={userItem.isActive ? 'default' : 'secondary'}>
                    {userItem.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  Joined {format(new Date(userItem.createdAt), 'MMM d, yyyy')}
                </div>
                
                {userItem.id !== user?.id && (
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => handleEditUser(userItem)}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => handleOpenPasswordReset(userItem.id, userItem.name)} title="Reset Password">
                        <KeyRound className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDeleteUser(userItem.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
                
                {userItem.id === user?.id && (
                  <p className="text-xs text-muted-foreground italic">This is your account</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <UserCog className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No users found</p>
          </div>
        )}

        {/* Edit User Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>Update user profile information</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input 
                  value={editName} 
                  onChange={(e) => {
                    setEditName(e.target.value);
                    setEditNameError('');
                  }} 
                  placeholder="Full name"
                  className={editNameError ? 'border-destructive' : ''}
                />
                {editNameError && <p className="text-sm text-destructive">{editNameError}</p>}
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  type="email" 
                  value={editEmail} 
                  onChange={(e) => {
                    setEditEmail(e.target.value);
                    setEditEmailError('');
                  }} 
                  placeholder="email@example.com"
                  className={editEmailError ? 'border-destructive' : ''}
                />
                {editEmailError && <p className="text-sm text-destructive">{editEmailError}</p>}
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input 
                  value={editPhone} 
                  onChange={(e) => {
                    setEditPhone(e.target.value);
                    setEditPhoneError('');
                  }} 
                  placeholder="Phone number"
                  className={editPhoneError ? 'border-destructive' : ''}
                />
                {editPhoneError && <p className="text-sm text-destructive">{editPhoneError}</p>}
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input 
                  value={editAddress} 
                  onChange={(e) => {
                    setEditAddress(e.target.value);
                    setEditAddressError('');
                  }} 
                  placeholder="Address"
                  className={editAddressError ? 'border-destructive' : ''}
                />
                {editAddressError && <p className="text-sm text-destructive">{editAddressError}</p>}
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editIsActive ? 'active' : 'inactive'} onValueChange={(v) => setEditIsActive(v === 'active')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleUpdateUser}>
                Update User
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action will delete this user. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Password Reset Dialog */}
      <Dialog open={isPasswordResetOpen} onOpenChange={setIsPasswordResetOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              Set a new password for {resetUserName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>New Password * (min 10 characters)</Label>
              <Input 
                type="password" 
                value={newPassword} 
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setNewPasswordError('');
                }} 
                placeholder="Enter new password"
                className={newPasswordError ? 'border-destructive' : ''}
              />
              {newPasswordError && <p className="text-sm text-destructive">{newPasswordError}</p>}
            </div>
            <div className="space-y-2">
              <Label>Confirm Password *</Label>
              <Input 
                type="password" 
                value={confirmPassword} 
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setConfirmPasswordError('');
                }} 
                placeholder="Confirm new password"
                className={confirmPasswordError ? 'border-destructive' : ''}
              />
              {confirmPasswordError && <p className="text-sm text-destructive">{confirmPasswordError}</p>}
            </div>
            <Button className="w-full bg-accent hover:bg-accent/90" onClick={handleResetPassword}>
              Reset Password
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Users;
