export type Language = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export type UserRole =
  | 'CITIZEN'
  | 'SUPER_ADMIN'
  | 'WEBSITE_ADMIN'
  | 'CONTENT_MANAGER'
  | 'SERVICE_MANAGER'
  | 'PROJECT_MANAGER'
  | 'AI_MANAGER'
  | 'APPLICATION_REVIEWER';

export type RouteId =
  | 'home'
  | 'about'
  | 'services'
  | 'education'
  | 'startup'
  | 'industry'
  | 'projects'
  | 'news'
  | 'policies'
  | 'transparency'
  | 'contact'
  | 'dashboard'
  | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  status: 'active' | 'suspended';
  phone?: string;
  district?: string;
  organization?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CredentialAdminAccount {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  role: Exclude<UserRole, 'CITIZEN'>;
  status: 'active' | 'suspended';
  authProvider: 'credentials';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WebsiteSettings {
  siteNameBn: string;
  siteNameEn: string;
  taglineBn: string;
  taglineEn: string;
  primaryColor: string;
  accentColor: string;
  maintenanceMode: boolean;
  contactEmail: string;
  contactPhone: string;
  contactAddressBn: string;
  contactAddressEn: string;
  developerName: string;
  agencyName: string;
  developerDescriptionBn: string;
  developerDescriptionEn: string;
  websiteCreationDate: string;
  portfolioUrl: string;
  developerContact: string;
  footerCreditBn: string;
  footerCreditEn: string;
  aiEnabled: boolean;
  aiNameBn: string;
  aiNameEn: string;
  aiWelcomeBn: string;
  aiWelcomeEn: string;
  aiInstructions: string;
  aiResponseLength: 'concise' | 'balanced' | 'detailed';
  aiHistoryEnabled: boolean;
  aiVoiceEnabled: boolean;
  aiDailyLimit: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface DigitalService {
  id: string;
  slug?: string;
  titleBn: string;
  titleEn: string;
  category: string;
  descriptionBn: string;
  descriptionEn: string;
  eligibilityBn: string;
  eligibilityEn: string;
  requiredDocs: string[];
  serviceMode: 'simulated' | 'informational';
  isPublished: boolean;
  acceptingApplications: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'info_requested'
  | 'approved'
  | 'rejected';

export interface ServiceApplication {
  id: string;
  trackingCode: string;
  serviceId: string;
  serviceTitleBn: string;
  serviceTitleEn: string;
  applicantUid: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  district: string;
  organization?: string;
  summary: string;
  attachmentName?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  reviewedBy?: string;
  // Official Bangladesh Government Application Form Fields
  receivingAuthority?: string;
  applicationDate?: string;
  applicationSubject?: string;
  applicantNameBn?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  gender?: string;
  religion?: string;
  nationality?: string;
  maritalStatus?: string;
  nidNumber?: string;
  alternatePhone?: string;
  occupation?: string;
  designation?: string;
  applicantCategory?: string;
  applicantPhotoName?: string;
  division?: string;
  upazila?: string;
  postOffice?: string;
  postalCode?: string;
  presentAddress?: string;
  sameAsPresentAddress?: boolean;
  permanentDivision?: string;
  permanentDistrict?: string;
  permanentUpazila?: string;
  permanentPostOffice?: string;
  permanentPostalCode?: string;
  permanentAddress?: string;
  orgRegNumber?: string;
  educationQualification?: string;
  institutionBoard?: string;
  passingYear?: string;
  requestedSupportDetail?: string;
  challanNumber?: string;
  challanDate?: string;
  bankBranch?: string;
  feeAmount?: string;
  enclosedDocs?: string[];
  declarationAccepted?: boolean;
  signatureName?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface IctProject {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  organizationBn: string;
  organizationEn: string;
  directorLabel: string;
  startDate: string;
  completionDate: string;
  budgetLabel: string;
  progress: number;
  status: 'ongoing' | 'completed' | 'planned';
  district: string;
  isDemo: boolean;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NewsCategory =
  | 'news'
  | 'notice'
  | 'order'
  | 'recruitment'
  | 'tender'
  | 'press'
  | 'event'
  | 'publication'
  | 'policy';

export interface NewsNotice {
  id: string;
  category: NewsCategory;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  publishDate: string;
  referenceCode?: string;
  imageUrl?: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StartupEntry {
  id: string;
  name: string;
  sectorBn: string;
  sectorEn: string;
  stage: string;
  district: string;
  descriptionBn: string;
  descriptionEn: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TrainingProgram {
  id: string;
  type: 'course' | 'scholarship' | 'fellowship' | 'internship' | 'hackathon' | 'webinar';
  titleBn: string;
  titleEn: string;
  provider: string;
  duration: string;
  deadline: string;
  descriptionBn: string;
  descriptionEn: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiKnowledgeItem {
  id: string;
  title: string;
  questionBn?: string;
  questionEn?: string;
  category: string;
  contentBn: string;
  contentEn: string;
  sourceLabel?: string;
  sourceUrl?: string;
  isApproved: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AiConversationLog {
  id: string;
  uid: string;
  question: string;
  answerSnippet?: string;
  language: Language;
  helpful: 'none' | 'up' | 'down';
  unanswered: boolean;
  createdAt?: unknown;
}

export interface UserNotification {
  id: string;
  uid: string;
  titleBn: string;
  titleEn: string;
  messageBn: string;
  messageEn: string;
  read: boolean;
  createdAt?: unknown;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  details?: string;
  createdAt?: unknown;
}

export interface UploadedDocument {
  id: string;
  titleBn: string;
  titleEn: string;
  category: string;
  fileType: string;
  fileSizeLabel?: string;
  fileUrl?: string;
  storedFileName?: string;
  summary?: string;
  uploadedByUid: string;
  isPublic: boolean;
  createdAt?: unknown;
}

export interface UploadedFileAsset {
  storedName: string;
  fileName: string;
  url: string;
  sizeBytes: number;
  sizeLabel: string;
  fileType: string;
  isImage: boolean;
  uploadedAt?: string;
}

export type BulkDeletableKind =
  | 'news'
  | 'startups'
  | 'trainingPrograms'
  | 'documents'
  | 'services'
  | 'projects'
  | 'knowledgeBase'
  | 'applications';

export interface DistrictIctHub {
  id: string;
  divisionBn: string;
  divisionEn: string;
  districtBn: string;
  districtEn: string;
  x: number;
  y: number;
  hiTechParksBn: string[];
  hiTechParksEn: string[];
  trainingCentersDemo: number;
  startupsDemo: number;
  initiativesBn: string;
  initiativesEn: string;
  isVerifiedPark: boolean;
}
