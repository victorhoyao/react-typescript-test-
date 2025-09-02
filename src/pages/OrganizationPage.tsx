import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import Sidebar from "../components/Sidebar.tsx";
import CompanyHeader from "../components/CompanyHeader.tsx"; 
import OrganizationDetails from "../components/OrganizationDetails.tsx";
import ContactDetails from "../components/ContactDetails.tsx";
import PhotoSection from "../components/PhotoSection.tsx";
import Modal from "../components/Modal.tsx";

import NameEditDialog from "../dialogs/NameEditDialog.tsx";
import CompanyDeleteDialog from "../dialogs/CompanyDeleteDialog.tsx";
import OrganizationDialog from "../dialogs/OrganizationDialog.tsx";
import ContactDialog from "../dialogs/ContactDialog.tsx";

import { organizationStore } from "../stores/OrganizationStore.ts";

const OrganizationPage: React.FC = observer(() => {
  const {
    organization,
    contact,
    loading,
    error,
    nameEditModalOpen,
    deleteModalOpen,
    organizationDialogOpen,
    contactDialogOpen,
    initialize,
    updateOrganizationName,
    deleteOrganization,
    updateOrganization,
    updateContact,
    uploadImage,
    deleteImage,
    openNameEditModal,
    closeNameEditModal,
    openDeleteModal,
    closeDeleteModal,
    openOrganizationDialog,
    closeOrganizationDialog,
    openContactDialog,
    closeContactDialog,
    clearError
  } = organizationStore;

  // Function to format date from ISO format to DD.MM.YYYY
  const formatDate = (isoDate: string): string => {
    if (!isoDate) return '';
    try {
      const date = new Date(isoDate);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}.${month}.${year}`;
    } catch (error) {
      return isoDate; // Return original if parsing fails
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  const handleEditContact = async (data: {
    person: string;
    phoneNumber: string;
    email: string;
  }) => {
    const nameParts = data.person.trim().split(" ");
    const updateData = {
      lastname: nameParts[nameParts.length - 1], // Last part is the lastname
      firstname: nameParts.slice(0, -1).join(" "), // Everything except last part is firstname
      phone: data.phoneNumber,
      email: data.email
    };
    await updateContact(updateData);
  };

  const handleUpdateOrg = async (data: {
    businessEntity: string;
    agreementNumber: string;
    agreementDate: string;
    type: string[];
  }) => {
    const updateData = {
      businessEntity: data.businessEntity,
      contract: {
        no: data.agreementNumber,
        issue_date: data.agreementDate,
      },
      type: data.type
    };
    await updateOrganization(updateData);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="loading">Error: {error}</div>;
  if (!organization || !contact) return <div className="loading">No data available</div>;

  return (
    <>
      <Sidebar />
      <main className="app__main">
        <div className="app__content">
          <CompanyHeader 
            name={organization.name} 
            onEdit={openNameEditModal} 
            onDelete={openDeleteModal} 
          />
          
          {/* Name Edit Modal */}
          <Modal isOpen={nameEditModalOpen} onClose={closeNameEditModal}>
            <NameEditDialog 
              name={organization.name} 
              onCancel={closeNameEditModal} 
              onSave={updateOrganizationName} 
            />
          </Modal>
          
          {/* Delete Modal */}
          <Modal isOpen={deleteModalOpen} onClose={closeDeleteModal}>
            <CompanyDeleteDialog 
              onCancel={closeDeleteModal} 
              onSave={deleteOrganization}
            />
          </Modal>
          
          {organizationDialogOpen ? (
            <OrganizationDialog 
              organization={organization} 
              onSave={handleUpdateOrg} 
              onClose={closeOrganizationDialog} 
            />
          ) : (
            <OrganizationDetails
              onEdit={openOrganizationDialog}
              title="Company Details"
              fields={[
                { 
                  label: "Agreement:", 
                  value: `${organization.contract.no}/${formatDate(organization.contract.issue_date)}` 
                },
                { 
                  label: "Business entity:", 
                  value: organization.businessEntity 
                },
                { 
                  label: "Company type:", 
                  value: organization.type.join(", ")
                }
              ]}
            />
          )}
          
          {contactDialogOpen ? (
            <ContactDialog 
              contact={contact} 
              onSave={handleEditContact} 
              onClose={closeContactDialog} 
            />
          ) : (
            <ContactDetails
              onEdit={openContactDialog}
              title="Contact Details"
              fields={[
                { 
                  label: "Name:", 
                  value: `${contact.firstname} ${contact.lastname}` 
                },
                { 
                  label: "Phone:", 
                  value: contact.phone 
                },
                { 
                  label: "Email:", 
                  value: contact.email 
                }
              ]}
            />
          )}
          
          <PhotoSection 
            photos={organization.photos} 
            onUpload={uploadImage} 
            onDelete={deleteImage} 
          />
        </div>
      </main>
    </>
  );
});

export default OrganizationPage; 