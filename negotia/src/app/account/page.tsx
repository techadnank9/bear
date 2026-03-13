import { AccountSettings } from '@stackframe/stack';

export default function AccountPage() {
  return (
    <div className='mx-auto max-w-2xl px-6 py-10'>
      <h1 className='mb-6 text-2xl font-bold text-gray-900'>
        Account Settings
      </h1>
      <AccountSettings />
    </div>
  );
}
