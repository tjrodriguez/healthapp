import React from 'react';
import { Alert, LoadingSpinner } from '../../Common';

function AdminSpecializationsTab({
    handleOpenSpecForm,
    specError,
    setSpecError,
    specLoading,
    specializations,
    formatDate,
    handleDeleteSpecialization,
    showSpecModal,
    setShowSpecModal,
    editingSpec,
    handleEditSpecialization,
    handleCreateSpecialization,
    setEditingSpec,
    newSpec,
    setNewSpec,
}) {
    return (
        <div className="admin-specializations-tab admin-dashboard__content-card">
            <div className="admin-dashboard__content-header">
                <h3>Specializations</h3>
                <button type="button" className="admin-dashboard__btn-create" onClick={() => handleOpenSpecForm()}>
                    + New Specialization
                </button>
            </div>

            {specError && (
                <Alert variant="danger" closeable onClose={() => setSpecError('')}>
                    {specError}
                </Alert>
            )}

            {specLoading ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>
                    <LoadingSpinner size="lg" message="Loading specializations..." />
                </div>
            ) : specializations.length === 0 ? (
                <p className="admin-dashboard__empty-note">No specializations found.</p>
            ) : (
                <div className="admin-dashboard__table-container">
                    <table className="admin-dashboard__table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {specializations.map((spec) => (
                                <tr key={spec.id}>
                                    <td><strong>{spec.name}</strong></td>
                                    <td>{spec.description || '-'}</td>
                                    <td>{formatDate(spec.created_at)}</td>
                                    <td>
                                        <div className="admin-dashboard__action-buttons">
                                            <button type="button" className="admin-dashboard__btn-edit" onClick={() => handleOpenSpecForm(spec)}>Edit</button>
                                            <button type="button" className="admin-dashboard__btn-delete" onClick={() => handleDeleteSpecialization(spec.id)}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showSpecModal && (
                <div className="modal__overlay" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={() => setShowSpecModal(false)} role="button" tabIndex={0}>
                    <div className="modal__content" onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } }} onClick={(e) => e.stopPropagation()} role="button" tabIndex={0}>
                        <h3>{editingSpec ? 'Edit Specialization' : 'New Specialization'}</h3>
                        <form onSubmit={editingSpec ? handleEditSpecialization : handleCreateSpecialization}>
                            <div className="modal__form-group">
                                <label>Specialization Name</label>
                                <input
                                    type="text"
                                    value={editingSpec ? editingSpec.name : newSpec.name}
                                    onChange={(e) => editingSpec
                                        ? setEditingSpec({ ...editingSpec, name: e.target.value })
                                        : setNewSpec({ ...newSpec, name: e.target.value })
                                    }
                                    placeholder="e.g., Cardiology"
                                    required
                                />
                            </div>
                            <div className="modal__form-group">
                                <label>Description</label>
                                <textarea
                                    rows="3"
                                    value={editingSpec ? editingSpec.description : newSpec.description}
                                    onChange={(e) => editingSpec
                                        ? setEditingSpec({ ...editingSpec, description: e.target.value })
                                        : setNewSpec({ ...newSpec, description: e.target.value })
                                    }
                                    placeholder="Brief description"
                                />
                            </div>
                            <div className="modal__button-group">
                                <button type="button" onClick={() => setShowSpecModal(false)} className="modal__btn-cancel">Cancel</button>
                                <button type="submit" className="modal__btn-submit">{editingSpec ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminSpecializationsTab;
