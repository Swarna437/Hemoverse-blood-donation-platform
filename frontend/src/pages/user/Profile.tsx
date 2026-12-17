import { useEffect, useState } from 'react';
import { User as UserIcon, Droplet, MapPin, Bell } from 'lucide-react';

import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';

import { currentUser, bloodGroups } from '../../data/mockData';
import { useToast } from '../../components/common/Toast';
import { formatDate } from '../../utils/format';
import { authService } from '../../services/auth.service';

type Preferences = {
  availableForDonation: boolean;
  emergencyNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
};

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  bloodGroup: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
};

function Toggle({ checked, onChange, label, description}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-ink-900">
          {label}
        </p>

        {description && (
          <p className="text-xs text-ink-500">
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
          checked
            ? 'justify-end bg-crimson-500'
            : 'justify-start bg-ink-100'
        }`}
      >
        <span className="h-5 w-5 rounded-full bg-white shadow" />
      </button>
    </label>
  );
}

export default function Profile() {
  const { showToast } = useToast();

  const [form, setForm] = useState<ProfileForm>({
    name: '',
    email: '',
    phone: '',
    gender: '',
    bloodGroup: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const [prefs, setPrefs] = useState<Preferences>({
    availableForDonation: false,
    emergencyNotifications: false,
    emailNotifications: false,
    smsNotifications: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /**
   * Load current user
   */
  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoading(true);

        const user: any = await authService.me();

        console.log('GET /me response:', user);

        /**
         * Personal information
         */
        setForm({
          name: user?.name ?? '',
          email: user?.email ?? '',
          phone: user?.phone ?? '',
          gender: user?.gender ?? '',
          bloodGroup: user?.bloodGroup ?? '',
          address: user?.location?.address ?? '',
          city: user?.location?.city ?? '',
          state: user?.location?.state ?? '',
          postalCode: user?.location?.postalCode ?? '',
        });

        setPrefs({ 
          availableForDonation: Boolean(user?.preferences?.availableForDonation),
          emergencyNotifications: Boolean(user?.preferences?.emergencyNotifications),
          emailNotifications: Boolean(user?.preferences?.emailNotifications),
          smsNotifications: Boolean(user?.preferences?.smsNotifications),
        });

      } catch (error) {
        console.error('Failed to load profile:', error);
        showToast('Failed to load profile.', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [showToast]);

  /**
   * Update normal form fields
   */
  const update = (field: keyof ProfileForm, value: string ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /**
   * Update preference toggle
   */
  const updatePreference = ( field: keyof Preferences, value: boolean) => {
    setPrefs((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /**
   * Save profile
   */
const handleSave = async () => {
  try {
    setSaving(true);

    const payload = {
      ...form,
      availableForDonation: prefs.availableForDonation,
      emergencyNotifications: prefs.emergencyNotifications,
      emailNotifications: prefs.emailNotifications,
      smsNotifications: prefs.smsNotifications,
    };

    const updatedUser = await authService.update(payload);
    if (updatedUser?.preferences) {
      setPrefs({
        availableForDonation: Boolean(updatedUser.preferences.availableForDonation),
        emergencyNotifications: Boolean(updatedUser.preferences.emergencyNotifications),
        emailNotifications: Boolean(updatedUser.preferences.emailNotifications),
        smsNotifications: Boolean(updatedUser.preferences.smsNotifications),
      });
    }

    showToast('Profile updated successfully.', 'success');
  } catch (error) {
    console.error('Failed to update profile:', error);

    showToast('Failed to update profile.', 'error');
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-ink-500">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-ink-50 bg-mist py-10">
      <div className="container-app max-w-3xl space-y-6">

        {/* Header */}
        <div>
          <span className="eyebrow">
            <UserIcon className="h-3.5 w-3.5" />
            Profile
          </span>

          <h1 className="mt-2 text-3xl font-semibold">
            Manage your profile
          </h1>
        </div>

        {/* Personal Information */}
        <Card padding="lg" className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-300">
            <UserIcon className="h-4 w-4" />
            Personal Information
          </h2>

          <Input
            label="Name"
            value={form.name}
            onChange={(e) =>
              update('name', e.target.value)
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) =>
                update('email', e.target.value)
              }
            />

            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) =>
                update('phone', e.target.value)
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Gender"
              value={form.gender}
              onChange={(e) =>
                update('gender', e.target.value)
              }
              options={[
                {
                  label: 'Male',
                  value: 'Male',
                },
                {
                  label: 'Female',
                  value: 'Female',
                },
                {
                  label: 'Other',
                  value: 'Other',
                },
              ]}
            />
          </div>
        </Card>

        {/* Blood Information */}
        <Card padding="lg" className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-300">
            <Droplet className="h-4 w-4" />
            Blood Information
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Blood Group"
              value={form.bloodGroup}
              onChange={(e) =>
                update(
                  'bloodGroup',
                  e.target.value
                )
              }
              options={bloodGroups.map((group) => ({
                label: group,
                value: group,
              }))}
            />

            <Input
              label="Last Donation"
              value={formatDate(
                currentUser.donorInfo.lastDonation || ''
              )}
              disabled
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Donation Count"
              value={String(
                currentUser.donorInfo.donationCount
              )}
              disabled
            />

            <Input
              label="Donor Status"
              value={
                currentUser.donorInfo.available
                  ? 'Available'
                  : 'Unavailable'
              }
              disabled
            />
          </div>
        </Card>

        {/* Location */}
        <Card padding="lg" className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-300">
            <MapPin className="h-4 w-4" />
            Location
          </h2>

          <Input
            label="Address"
            value={form.address}
            onChange={(e) =>
              update('address', e.target.value)
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="City"
              value={form.city}
              onChange={(e) =>
                update('city', e.target.value)
              }
            />

            <Input
              label="State"
              value={form.state}
              onChange={(e) =>
                update('state', e.target.value)
              }
            />

            <Input
              label="Postal Code"
              value={form.postalCode}
              onChange={(e) =>
                update(
                  'postalCode',
                  e.target.value
                )
              }
            />
          </div>
        </Card>

        {/* Preferences */}
        <Card padding="lg">
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-300">
            <Bell className="h-4 w-4" />
            Preferences
          </h2>

          <div className="divide-y divide-ink-50">

            <Toggle
              checked={
                prefs.availableForDonation
              }
              onChange={(value) =>
                updatePreference(
                  'availableForDonation',
                  value
                )
              }
              label="Available for Donation"
              description="Show up in donor searches near you."
            />

            <Toggle
              checked={
                prefs.emergencyNotifications
              }
              onChange={(value) =>
                updatePreference(
                  'emergencyNotifications',
                  value
                )
              }
              label="Receive Emergency Notifications"
              description="Get alerted for critical requests matching your blood group."
            />

            <Toggle
              checked={
                prefs.emailNotifications
              }
              onChange={(value) =>
                updatePreference(
                  'emailNotifications',
                  value
                )
              }
              label="Receive Email Notifications"
            />

            <Toggle
              checked={
                prefs.smsNotifications
              }
              onChange={(value) =>
                updatePreference(
                  'smsNotifications',
                  value
                )
              }
              label="Receive SMS Notifications"
            />

          </div>
        </Card>

        {/* Save */}
        <div className="flex justify-end">
          <Button
            size="lg"
            onClick={handleSave}
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : 'Save Changes'}
          </Button>
        </div>

      </div>
    </div>
  );
}