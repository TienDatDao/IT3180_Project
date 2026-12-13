import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUserSession } from '../../presentation/actions/session.helper';
import { appContainer } from '../../infrastructure/di';
import { ProfileForm } from '../../presentation/components/profile/profile-form';

/**
 * @file page.tsx (profile)
 * @description Trang Hồ sơ cá nhân & Bảo mật tài khoản (Server Component).
 * Đọc hồ sơ đã lưu theo phiên trước khi cho phép chỉnh sửa.
 */
export default async function ProfilePage(): Promise<React.JSX.Element> {
  const session = await getCurrentUserSession();

  if (!session) {
    redirect('/login');
  }

  const profile = await appContainer.auth.getProfile().execute({}, session);
  if (!profile.success) {
    return (
      <main role="alert" className="mx-auto max-w-2xl p-4 text-sm text-red-700">
        Không thể tải hồ sơ. Vui lòng tải lại trang hoặc liên hệ quản lý bưu cục.
      </main>
    );
  }

  const { id, username, role, fullName, phone } = profile.data;
  return <ProfileForm key={id} user={{ username, role, fullName, phone }} />;
}
