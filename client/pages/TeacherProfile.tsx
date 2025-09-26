import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  ArrowLeft, 
  Camera, 
  Upload, 
  Edit, 
  Save, 
  User, 
  Trophy, 
  Images, 
  Calendar,
  MapPin,
  Phone,
  Mail,
  GraduationCap,
  Building,
  Users,
  CheckCircle,
  XCircle,
  Target
} from 'lucide-react';

interface Teacher {
  _id: string;
  facultyId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  profilePhoto: string;
  assignedStudents: Array<{
    _id: string;
    name: string;
    enrollmentNumber: string;
    department: string;
    year: string;
  }>;
  status: string;
  createdAt: string;
}

interface ActivityTemplate {
  _id: string;
  name: string;
  description: string;
  category: string;
  subCategory: string;
  level: string;
  points: number;
  maxPoints: number;
  isActive: boolean;
  createdAt: string;
}

export default function TeacherProfile() {
  const navigate = useNavigate();
  const { facultyId } = useParams<{ facultyId: string }>();
  const { toast } = useToast();
  const profilePhotoRef = useRef<HTMLInputElement>(null);
  
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [activityTemplates, setActivityTemplates] = useState<ActivityTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTeacher, setEditedTeacher] = useState<Teacher | null>(null);

  useEffect(() => {
    fetchTeacherData();
  }, [facultyId]);

  const fetchTeacherData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // If facultyId is not provided, try to get from localStorage
      const currentFacultyId = facultyId || localStorage.getItem('userId');
      
      console.log('Current Faculty ID:', currentFacultyId);
      console.log('From URL params:', facultyId);
      console.log('From localStorage:', localStorage.getItem('userId'));
      
      if (!currentFacultyId) {
        setError('Faculty ID not found. Please log in again.');
        setLoading(false);
        return;
      }
      
      const response = await fetch(`/api/teachers/${currentFacultyId}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch teacher data');
      }
      
      const teacherData = await response.json();
      setTeacher(teacherData);
      setEditedTeacher(teacherData);
      
      // Fetch activity templates
      fetchActivityTemplates(currentFacultyId);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching teacher data');
      console.error('Error fetching teacher data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivityTemplates = async (currentFacultyId: string) => {
    try {
      const response = await fetch(`/api/teachers/${currentFacultyId}/activities`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch activity templates');
      }
      
      const templatesData = await response.json();
      setActivityTemplates(templatesData);
    } catch (err: any) {
      console.error('Error fetching activity templates:', err);
    }
  };

  const handleProfilePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && editedTeacher) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        setEditedTeacher(prev => prev ? { ...prev, profilePhoto: photoUrl } : null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    if (!editedTeacher) return;
    
    try {
      const response = await fetch(`/api/teachers/${editedTeacher.facultyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedTeacher),
      });

      if (!response.ok) {
        throw new Error('Failed to update teacher profile');
      }

      const updatedTeacher = await response.json();
      setTeacher(updatedTeacher);
      setEditedTeacher(updatedTeacher); // Also update editedTeacher to be in sync
      setIsEditing(false);
      
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (err: any) {
      console.error('Error updating teacher profile:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading teacher profile...</p>
        </div>
      </div>
    );
  }

  // CORRECTED GUARD CLAUSE: Checks for `editedTeacher` instead of `teacher`
  if (error || !editedTeacher) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center mb-4">{error || 'Teacher not found'}</p>
            <div className="flex justify-center">
              <Button onClick={() => navigate(-1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex items-center justify-between">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          {isEditing ? (
            <div className="flex space-x-2">
              <Button onClick={handleSaveProfile}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
              <Button variant="outline" onClick={() => {
                setEditedTeacher(teacher); // Revert changes by resetting from original teacher state
                setIsEditing(false);
              }}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Profile</CardTitle>
                <CardDescription>Your teacher profile information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center text-center mb-6">
                  <div className="relative mb-4">
                    <Avatar className="h-32 w-32">
                      {editedTeacher.profilePhoto ? (
                        <AvatarImage src={editedTeacher.profilePhoto} alt={editedTeacher.name} />
                      ) : (
                        <AvatarFallback className="text-2xl">
                          {getInitials(editedTeacher.name)}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    {isEditing && (
                      <div className="absolute bottom-0 right-0">
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="rounded-full h-8 w-8 p-0"
                          onClick={() => profilePhotoRef.current?.click()}
                        >
                          <Camera className="h-4 w-4" />
                        </Button>
                        <input 
                          type="file" 
                          ref={profilePhotoRef} 
                          className="hidden" 
                          accept="image/*"
                          onChange={handleProfilePhotoUpload}
                        />
                      </div>
                    )}
                  </div>
                  <h2 className="text-2xl font-bold">{editedTeacher.name}</h2>
                  <p className="text-gray-600">{editedTeacher.designation}</p>
                  <Badge className="mt-2" variant={editedTeacher.status === 'active' ? 'default' : 'secondary'}>
                    {editedTeacher.status === 'active' ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <User className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Faculty ID</p>
                      <p className="font-medium">{editedTeacher.facultyId}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      {isEditing ? (
                        <Input 
                          value={editedTeacher.email} 
                          onChange={(e) => setEditedTeacher(prev => prev ? {...prev, email: e.target.value} : null)}
                        />
                      ) : (
                        <p className="font-medium">{editedTeacher.email}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      {isEditing ? (
                        <Input 
                          value={editedTeacher.phone} 
                          onChange={(e) => setEditedTeacher(prev => prev ? {...prev, phone: e.target.value} : null)}
                        />
                      ) : (
                        <p className="font-medium">{editedTeacher.phone}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Building className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Department</p>
                      {isEditing ? (
                        <Input 
                          value={editedTeacher.department} 
                          onChange={(e) => setEditedTeacher(prev => prev ? {...prev, department: e.target.value} : null)}
                        />
                      ) : (
                        <p className="font-medium">{editedTeacher.department}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <GraduationCap className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Designation</p>
                      {isEditing ? (
                        <Input 
                          value={editedTeacher.designation} 
                          onChange={(e) => setEditedTeacher(prev => prev ? {...prev, designation: e.target.value} : null)}
                        />
                      ) : (
                        <p className="font-medium">{editedTeacher.designation}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Joined On</p>
                      <p className="font-medium">{new Date(editedTeacher.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {/* Assigned Students */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-purple-600" />
                  <span>Assigned Students ({editedTeacher.assignedStudents.length})</span>
                </CardTitle>
                <CardDescription>Students under your mentorship</CardDescription>
              </CardHeader>
              <CardContent>
                {editedTeacher.assignedStudents.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No students assigned to you yet</p>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Enrollment</TableHead>
                          <TableHead>Department</TableHead>
                          <TableHead>Year</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {editedTeacher.assignedStudents.map((student) => (
                          <TableRow key={student._id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell className="font-mono">{student.enrollmentNumber}</TableCell>
                            <TableCell>{student.department}</TableCell>
                            <TableCell>{student.year}</TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => navigate(`/student/${student.enrollmentNumber}`)}
                              >
                                View Profile
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Activity Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-green-600" />
                  <span>Activity Templates</span>
                </CardTitle>
                <CardDescription>Activities you've created for students</CardDescription>
              </CardHeader>
              <CardContent>
                {activityTemplates.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No activity templates created yet</p>
                    <Button className="mt-4" onClick={() => navigate('/add-activity')}>
                      Create Activity Template
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Activity</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Points</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Created</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {activityTemplates.map((template) => (
                          <TableRow key={template._id}>
                            <TableCell className="font-medium">{template.name}</TableCell>
                            <TableCell>
                              <div>
                                <div>{template.category}</div>
                                {template.subCategory && (
                                  <div className="text-sm text-gray-500">{template.subCategory}</div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">{template.points}</span>
                                <span className="text-sm text-gray-500">/ {template.maxPoints}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={template.isActive ? 'default' : 'secondary'}>
                                {template.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-gray-500">
                              {new Date(template.createdAt).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}