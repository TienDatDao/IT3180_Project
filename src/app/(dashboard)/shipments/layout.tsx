import type { ReactNode } from 'react';
import { USER_ROLE } from '../../../domain';
import { getCurrentUserSession, resolveRequiredHubId } from '../../../presentation/actions/session.helper';

export default async function ShipmentsLayout({ children }: { children: ReactNode }): Promise<ReactNode> {
  const session = await getCurrentUserSession();
  if (session?.role === USER_ROLE.ADMIN && !(await resolveRequiredHubId(session))) {
    return (
      <p role="status" className="rounded border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        Chọn một bưu cục đang hoạt động trên thanh điều hướng để nhập kho, bàn giao hoặc chuyển hoàn.
      </p>
    );
  }
  return children;
}
