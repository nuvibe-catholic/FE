import ChevronRightIcon2 from '@/assets/icons/icon_chevron_right2.svg?react';
import CameraFrame from '@/assets/icons/icon-camera-frame.svg';
import CameraInside from '@/assets/icons/icon-camera-inside.svg';
import { useUserStore } from '@/hooks/useUserStore';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { LogoutModal } from '@/components/profile/LogoutModal';
import useLogout from '@/hooks/mutation/auth/useLogout';
import { deleteUser } from '@/apis/auth';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useUserProfileImage, useUserNickname } from '@/hooks/queries/useUser';
import { useUpdateProfileImage } from '@/hooks/mutation/user/useUpdateProfileImage';

import { DeleteAccountModal } from '@/components/profile/DeleteAccountModal';

const ProfilePage = () => {
  const { nickname, profileImage, setProfileImage, setNickname, reset } = useUserStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const queryClient = useQueryClient();
  const { clearSession } = useAuth();

  // 프로필 이미지 조회
  const { data: profileData } = useUserProfileImage();
  // 닉네임 조회
  const { data: nicknameData } = useUserNickname();

  const { mutate: updateImage } = useUpdateProfileImage();

  // API로부터 프로필 이미지 동기화
  useEffect(() => {
    if (profileData?.data?.profileImage) {
      setProfileImage(profileData.data.profileImage);
    }
  }, [profileData, setProfileImage]);

  // API로부터 닉네임 동기화
  useEffect(() => {
    if (nicknameData?.data?.nickname) {
      setNickname(nicknameData.data.nickname);
    }
  }, [nicknameData, setNickname]);

  useEffect(() => {
    if (location.state?.toastMessage) {
      setToastMessage(location.state.toastMessage);
      const timer = setTimeout(() => {
        setToastMessage(null);
        window.history.replaceState({}, document.title);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // API로 이미지 업로드
      updateImage(file, {
        onSuccess: () => {
          setToastMessage("프로필 이미지가 변경되었습니다.");
          setTimeout(() => setToastMessage(null), 3000);
        },
        onError: (error) => {
          console.error("프로필 이미지 업로드 실패:", error);
          setToastMessage("이미지 업로드에 실패했습니다.");
          setTimeout(() => setToastMessage(null), 3000);
        },
      });

      // 미리보기용 로컬 업데이트
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleLogout = () => {
    setIsLogoutModalOpen(false);
    reset(); // 저장된 데이터 초기화
    logout();
  };

  const handleDeleteAccount = async () => {
    setIsDeleteModalOpen(false);
    try {
      await deleteUser();
      // 성공 시 세션 정리 및 로그인 페이지로 이동
      reset();
      clearSession();
      queryClient.clear();

      navigate("/login", {
        replace: true,
        state: {
          toastMessage: "계정이 삭제되었습니다."
        }
      });
    } catch (error) {
      console.error("Account deletion failed:", error);
      setToastMessage("계정 삭제에 실패했습니다.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const menuGroups = [
    {
      title: "계정관리",
      items: [
        { label: "닉네임 변경", onClick: () => navigate('/profile/edit/nickname'), hasArrow: true },
        { label: "이메일 변경", onClick: () => navigate('/profile/edit/email'), hasArrow: true },
        { label: "비밀번호 변경", onClick: () => navigate('/profile/edit/password'), hasArrow: true },
        { label: "로그아웃", onClick: () => setIsLogoutModalOpen(true), hasArrow: false },
        { label: "계정삭제", onClick: () => setIsDeleteModalOpen(true), hasArrow: false },
      ]
    },
    {
      title: "설정",
      items: [
        { label: "알림", onClick: () => navigate('/profile/setting/notifications'), hasArrow: true },
        { label: "서비스 이용약관", onClick: () => navigate('/profile/info/terms'), hasArrow: true },
      ]
    }
  ];

  return (
    <div className="w-full h-full bg-black text-white flex flex-col overflow-y-auto">
      <div className="flex flex-col items-center mt-[100px] mb-8">
        <div className="relative mb-[12px] w-[89.79px] h-[89.79px]">
          <div className="w-[89.79px] h-[89.79px] rounded-full overflow-hidden">
            <img
              src={profileImage}
              alt="profile"
              className="w-full h-full object-cover"
            />
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            className="hidden"
            accept="image/*"
          />
          <button
            onClick={handleCameraClick}
            className="absolute left-[68.58px] top-[67.37px] h-[24px] w-[24px] p-0 bg-transparent block"
            aria-label="Change profile picture"
          >
            <img src={CameraFrame} alt="" className="absolute inset-0 w-full h-full" />
            <img
              src={CameraInside}
              alt=""
              className="absolute z-10 w-[16.6px] h-[16.8px] left-[3.53px] top-[3.84px]"
            />
          </button>
        </div>

        <div className="
          font-['Pretendard'] 
          font-[500] 
          text-[35.4px] 
          text-[#F7F7F7] 
          leading-[140%] 
          tracking-[-0.03em]
          text-center
        ">
          {nickname}
        </div>
      </div>

      <div className="flex-1 px-4 pb-24">
        {
          menuGroups.map((group) => (
            <div key={group.title} className="mb-8">
              <h2 className="ST1 text-gray-200 mb-2 px-1 leading-[150%] tracking-[-0.025em]">{group.title}</h2>
              <div className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <button
                    key={item.label}
                    onClick={item.onClick}
                    className="w-full bg-gray-900 rounded-[5px] pl-[12px] pr-[10px] py-[12px] h-[48px] flex items-center justify-between active:scale-[0.99] transition-transform"
                  >
                    <span className="text-gray-300 B2 leading-[150%] tracking-[-0.025em]">{item.label}</span>
                    {item.hasArrow && <ChevronRightIcon2 className="text-gray-500 w-[24px] h-[24px]" />}
                  </button>
                ))}
              </div>
            </div>
          ))
        }
      </div>
      {toastMessage && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-[113px] w-full max-w-[393px] px-[24.5px] z-[9999] animate-fade-in-out flex justify-center pointer-events-none">
          <div className="w-full h-[48px] bg-[#D0D3D7]/85 backdrop-blur-[30px] text-black text-[14px] font-normal leading-[150%] tracking-[-0.025em] flex items-center justify-center px-[12px] py-[10px] rounded-[5px] shadow-[0_4px_4px_0_rgba(0,0,0,0.25)]">
            {toastMessage}
          </div>
        </div>
      )}

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
};
export default ProfilePage;
