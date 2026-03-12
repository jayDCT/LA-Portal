import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Edit, Eye, EyeOff, Mail, Phone, Calendar, Shield, CheckCircle2, Camera, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usersAPI } from "../services/api";
import PhoneInput from "@/components/ui/PhoneInput";
import { formatDisplayDate } from "@/utils/dateUtils";
import toast from "react-hot-toast";
import { getTheme } from "@/utils/authStorage";
function Profile() {
  const { user, loading, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user || {});


  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: profile.name || '',
    phone_number: profile.phone_number || ''
  });
 const theme = getTheme();
  useEffect(() => {
    if (user) {
      setProfile(user);
      setEditForm({
        name: user.name || '',
        phone_number: user.phone_number || ''
      });
    }
  }, [user]);

  const handleEditProfile = async () => {
    try {
      // Use id, user_id or _id whichever is available
      const userId = profile.id || profile.user_id || profile._id;

      
      if (!userId) {
        throw new Error('User ID not found in profile data');
      }
      const response = await usersAPI.update(userId, editForm);

      // Update local state with the response data
      // The API returns the updated user data
      if (response) {
        // Merge the response with existing profile, preserving the id field
        const updatedProfile = {
          ...profile,
          name: editForm.name,
          phone_number: editForm.phone_number,
          // Preserve the id field from the original profile
          id: profile.id || profile.user_id || profile._id
        };
        setProfile(updatedProfile);
        
        // Update the AuthContext and storage
        updateUserProfile({
          name: editForm.name,
          phone_number: editForm.phone_number
        });
        
        // Update the edit form with the new values
        setEditForm({
          name: editForm.name,
          phone_number: editForm.phone_number
        });
      }

      setIsEditDialogOpen(false);
      toast.success("Profile updated successfully!", {
        duration: 3000,
        position: "top-right",
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.message || "Failed to update profile", {
        duration: 4000,
        position: "top-right",
      });
    }
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: "bg-red-100 text-red-700 border-red-200",
      manager: "bg-purple-100 text-purple-700 border-purple-200",
      executive: "bg-orange-100 text-orange-700 border-orange-200",
      telecaller: "bg-blue-100 text-blue-700 border-blue-200"
    };
    return colors[role.toLowerCase()] || "bg-blue-100 text-blue-700 border-blue-200";
  };

  // Show loading state - only check if loading, not for profile._id existence
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Show error state if no profile data is available
  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Unable to load profile</div>
          <p className="text-gray-600">Please try refreshing the page or contact support.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div>
            
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: theme }}>
            Profile 
                  </h1>
            <p className="text-gray-600 mt-1">Manage your account information and security settings</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Profile Header Card */}
        <Card className="bg-white shadow-sm mb-6 overflow-hidden">
          <div style={{ backgroundColor: theme }} className="bg-indigo-500 h-32"></div>
          <div className="px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16">
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full bg-white border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span style={{ color: theme }} className="text-4xl font-bold text-indigo-600">
                        {getInitials(profile.name)}
                      </span>
                    )}
                  </div>
                  {/* <button className="absolute bottom-2 right-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-2 shadow-lg transition-colors">
                    <Camera className="h-4 w-4" />
                  </button> */}
                </div>
                <div className="pb-2 mb-5">
                  <h2 className="text-2xl font-bold text-white" >{profile.name.toUpperCase()  || 'Unknown User'}</h2>
                  {/* <p className="text-gray-600 mt-1">{profile.email || 'No email available'}</p> */}
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(profile.role)}`}>
                      <Shield className="h-3 w-3 mr-1" />
                      {profile.role || 'User'}
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {profile.status || 'Active'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6 md:mt-0 md:pb-2">
                <Button
                  variant="outline"
                  className="border-gray-300"
                  onClick={() => navigate('/pages/change-password')}
                >
                  <Lock className="mr-2 h-4 w-4" />
                  Change Password
                </Button>

                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                  <DialogTrigger asChild>
                    <Button  style={{ backgroundColor: theme }} className="bg-indigo-600 hover:bg-indigo-700">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-white sm:max-w-160">
                    <DialogHeader>
                      <DialogTitle className="text-indigo-600 font-semibold">Edit Profile </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-name">Full Name</Label>
                        <Input
                          id="edit-name"
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <PhoneInput
                          label="Phone Number"
                          value={editForm.phone_number}
                          onChange={(value) => setEditForm({ ...editForm, phone_number: value })}
                          placeholder="Enter your phone number"
                          required={false}
                          showValidation={true}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-email">Email Address</Label>
                        <Input
                          id="edit-email"
                          value={profile.email}
                          disabled
                          className="bg-gray-100 text-gray-500"
                        />
                        <p className="text-xs text-gray-500">Email cannot be changed</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-role">Role</Label>
                        <Input
                          id="edit-role"
                          value={profile.role}
                          disabled
                          className="bg-gray-100 text-gray-500"
                        />
                        <p className="text-xs text-gray-500">Contact administrator to change role</p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleEditProfile} className="bg-indigo-600 hover:bg-indigo-700">
                        Save Changes
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </Card>

        {/* Information Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <Card className="bg-white shadow-sm">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              <p className="text-sm text-gray-600 mt-1">Your basic profile details</p>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-100">
                  <Mail className="h-5 w-5 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Email Address</p>
                  <p className="text-sm text-gray-900 mt-1">{profile.email || 'No email available'}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-100">
                  <Phone className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Phone Number</p>
                  <p className="text-sm text-gray-900 mt-1">{profile.phone_number || 'No phone number'}</p>
                </div>
              </div>
              {/* <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-purple-100">
                  <Calendar className="h-5 w-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Joined Date</p>
                  <p className="text-sm text-gray-900 mt-1">{profile.created_at ? new Date(profile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown join date'}</p>
                </div>
              </div> */}
            </div>
          </Card>

          {/* Account Information */}
          <Card className="bg-white shadow-sm">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Account Information</h3>
              <p className="text-sm text-gray-600 mt-1">Your role and access level</p>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-100">
                  <Shield className="h-5 w-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Role</p>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(profile.role)}`}>
                      {profile.role || 'User'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-green-100">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Account Status</p>
                  <div className="mt-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
                      {profile.status || 'Active'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-orange-100">
                  <Lock className="h-5 w-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Password</p>
                  <p className="text-sm text-gray-900 mt-1">••••••••</p>
                  {/* <button
                    onClick={() => navigate('/pages/change-password')}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium mt-1"
                  >
                    Change password
                  </button> */}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Security Notice */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-sm mt-6">
          <div className="p-6">
            <div className="flex gap-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-100 flex-shrink-0">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Security Tip</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Keep your account secure by using a strong password and never sharing your credentials with others.
                 
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Profile;
