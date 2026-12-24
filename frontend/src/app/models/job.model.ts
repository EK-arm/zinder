export interface Job {
  id: string;
  title: string;
  imageUrl: string;
  location?: string;
  expectations?: string;
  requirements?: string;
  additionalInfo?: string;
  createdByRecruiterId: string;
  assignedRecruiterIds: string[];
  createdAt: string;
}

export interface JobLike {
  id: string;
  malshabId: string;
  jobId: string;
  rank: number;
  likedAt: string;
}

export interface JobPass {
  malshabId: string;
  jobId: string;
}
