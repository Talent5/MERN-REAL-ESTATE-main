import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const RoleBasedRedirect = () => {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      switch (currentUser.role) {
        case 'admin':
          navigate('/dashboard/admin');
          break;
        case 'landlord':
          navigate('/dashboard/landlord');
          break;
        case 'tenant':
        case 'student':
          navigate('/dashboard/tenant');
          break;
        default:
          navigate('/dashboard/tenant');
      }
    } else {
      navigate('/');
    }
  }, [currentUser, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
    </div>
  );
};

export default RoleBasedRedirect;
