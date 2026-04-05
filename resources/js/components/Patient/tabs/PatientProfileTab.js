import React from 'react';
import { Alert, Button, Card, FormField } from '../../Common';

function PatientProfileTab({ profileError, setProfileError, profileSuccess, setProfileSuccess, handleProfileSubmit, profileData, handleProfileFieldChange, profileLoading }) {
    return (
        <div className="patient-profile-tab patient-dashboard__content">
            <Card variant="elevated" className="patient-dashboard__profile-card">
                <div className="patient-dashboard__content-header">
                    <h3>My Profile</h3>
                </div>

                {profileError && <Alert variant="danger" closeable onClose={() => setProfileError('')}>{profileError}</Alert>}
                {profileSuccess && <Alert variant="success" closeable onClose={() => setProfileSuccess('')}>{profileSuccess}</Alert>}

                <form onSubmit={handleProfileSubmit} className="patient-dashboard__profile-form">
                    <div className="patient-dashboard__form-section">
                        <h4>Contact Information</h4>
                        <FormField
                            label="Phone Number"
                            type="tel"
                            value={profileData.phone}
                            onChange={(e) => handleProfileFieldChange('phone', e.target.value)}
                            placeholder="Enter your phone number"
                        />
                    </div>

                    <div className="patient-dashboard__form-section">
                        <h4>Medical Information</h4>
                        <FormField
                            label="Blood Group"
                            type="text"
                            value={profileData.blood_group}
                            onChange={(e) => handleProfileFieldChange('blood_group', e.target.value)}
                            placeholder="e.g., O+, AB-"
                        />
                        <FormField
                            label="Medical History"
                            type="textarea"
                            value={profileData.medical_history}
                            onChange={(e) => handleProfileFieldChange('medical_history', e.target.value)}
                            placeholder="List any chronic conditions, past surgeries, etc."
                        />
                        <FormField
                            label="Allergies"
                            type="textarea"
                            value={profileData.allergies}
                            onChange={(e) => handleProfileFieldChange('allergies', e.target.value)}
                            placeholder="List any known allergies (medications, food, etc.)"
                        />
                    </div>

                    <div className="patient-dashboard__form-section">
                        <h4>Emergency Contact</h4>
                        <FormField
                            label="Contact Name"
                            type="text"
                            value={profileData.emergency_contact_name}
                            onChange={(e) => handleProfileFieldChange('emergency_contact_name', e.target.value)}
                            placeholder="Emergency contact person's name"
                        />
                        <FormField
                            label="Contact Phone"
                            type="tel"
                            value={profileData.emergency_contact_phone}
                            onChange={(e) => handleProfileFieldChange('emergency_contact_phone', e.target.value)}
                            placeholder="Emergency contact phone number"
                        />
                    </div>

                    <div className="patient-dashboard__form-actions">
                        <Button
                            type="submit"
                            variant="primary"
                            loading={profileLoading}
                            disabled={profileLoading}
                            fullWidth
                        >
                            {profileLoading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}

export default React.memo(PatientProfileTab);
