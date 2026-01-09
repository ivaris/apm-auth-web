import { useEffect, useState } from 'react';
import { View, Heading, TextField, Button, Text, Card, Alert } from '@aws-amplify/ui-react';
import { fetchUserAttributes, updateUserAttributes, updatePassword } from 'aws-amplify/auth';

interface UserProfileProps {
  onBack: () => void;
}

export const UserProfile = ({ onBack }: UserProfileProps) => {
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    const loadAttributes = async () => {
      try {
        const attrs = await fetchUserAttributes();
        setName(attrs.name || '');
        setEmail(attrs.email || '');
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadAttributes();
  }, []);

  const handleSave = async () => {
    setMessage(null);
    try {
      await updateUserAttributes({
        userAttributes: {
          name: name,
        },
      });
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'Error updating profile.' });
    }
  };

  const handleChangePassword = async () => {
    setMessage(null);
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    try {
      await updatePassword({ oldPassword, newPassword });
      setMessage({ type: 'success', text: 'Password changed successfully.' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e: any) {
      setMessage({ type: 'error', text: e.message || 'Error changing password.' });
    }
  };

  if (loading) {
    return (
      <Card>
        <Text>Loading profile...</Text>
      </Card>
    );
  }

  return (
    <Card>
      <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <Heading level={2}>User Profile</Heading>
        <Button onClick={onBack} size="small">Back to Dashboard</Button>
      </View>

      {message && (
        <Alert variation={message.type} isDismissible={true} onDismiss={() => setMessage(null)} style={{ marginBottom: '1rem' }}>
          {message.text}
        </Alert>
      )}

      <View as="form" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <TextField
          label="Email"
          value={email}
          isReadOnly={true}
          descriptiveText="Email cannot be changed here."
        />
        <TextField
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        
        <Button variation="primary" onClick={handleSave} style={{ alignSelf: 'flex-start' }}>
          Save Changes
        </Button>

        <View style={{ marginTop: '2rem', borderTop: '1px solid #eee', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Heading level={3}>Change Password</Heading>
          <TextField
            label="Current Password"
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <TextField
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button variation="primary" onClick={handleChangePassword} style={{ alignSelf: 'flex-start' }}>
            Update Password
          </Button>
        </View>
      </View>
    </Card>
  );
};