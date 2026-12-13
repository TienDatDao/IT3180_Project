import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appContainer } from '../../src/infrastructure/di';
import { AUTH_COOKIE_NAME, __resetMockCookies, __setMockCookie, getDispatchShippersAction, getStaffListAction } from '../../src/presentation/actions';
import { USER_ROLE, USER_STATUS, PhoneNumber, User } from '../../src/domain';
import { InMemoryUserRepository } from '../application/mocks/in-memory-repositories';

test('TC-04.02.02 | Dispatch lists active local shippers without granting staff directory access', async (): Promise<void> => {
  const users = new InMemoryUserRepository();
  appContainer.reset({ userRepository: users });
  __resetMockCookies();
  assert.equal((await getDispatchShippersAction()).success, false);
  const hubId = 'hub-a';
  const driver = {
    id: 'local', hubId, username: 'local', fullName: 'Lan Anh',
    email: 'local@example.test', phone: PhoneNumber.create('0912345678'),
    passwordHash: 'test', role: USER_ROLE.SHIPPER, status: USER_STATUS.ACTIVE,
  };
  await users.save(new User(driver));
  await users.save(new User({ ...driver, id: 'other', hubId: 'hub-b' }));
  await users.save(new User({ ...driver, id: 'inactive', status: USER_STATUS.LOCKED }));
  await users.save(new User({ ...driver, id: 'manager', role: USER_ROLE.HUB_MANAGER }));
  for (const role of [USER_ROLE.HUB_MANAGER, USER_ROLE.HUB_STAFF, USER_ROLE.SHIPPER, USER_ROLE.ADMIN]) {
    const token = appContainer.authTokenService.generateToken({ userId: 'one', username: 'name', hubId, role });
    __setMockCookie(AUTH_COOKIE_NAME, token);
    const result = await getDispatchShippersAction();
    if (role === USER_ROLE.HUB_STAFF || role === USER_ROLE.HUB_MANAGER) {
      assert.deepEqual(result, { success: true, data: [{ id: driver.id, name: driver.fullName }] });
    } else {
      // Unselected Admin and Shipper both lack a valid dispatch context.
      assert.equal(result.success, false);
    }
    if (role === USER_ROLE.HUB_STAFF) {
      assert.equal((await getStaffListAction({ page: 1, limit: 20 })).success, false);
    }
  }
});
