export interface DashboardCounts {
  total_users: number;
  deleted_users: number;
  suspended_users: number;
  reported_users: number;
  completed_profiles: number;
}

export interface ListQuery {
  search: string;
  page: number;
  limit: number;
  sort_by: "created_at" | "name";
  sort_order: "asc" | "desc";
}

export interface UserSummary {
  _id: string;
  email: string;
  name?: string | null;
  age?: number | null;
  profile_photo?: string | null;
  created_at: string;
  status: "active" | "inactive" | "banned" | null;
  subscription_plan: "free" | "trial" | "monthly" | "yearly";
  subscription_status: "free" | "active";
  reports?: { report_reason: string; created_at: string }[];
}

export interface UserPage {
  users: UserSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoveTypeAnswer {
  question_id: {
    question_number: number;
    question_text: string;
    option_a_label: string;
    option_a_text: string;
    option_b_label: string;
    option_b_text: string;
  } | null;
  selected_option: string;
}

export interface LoveQAnswer {
  question_id: { order: number; question_text: string } | null;
  rating: number;
}

export interface UserProfile extends UserSummary {
  date_of_birth?: string;
  city?: string;
  gender?: string;
  looking_for?: string;
  app_language?: string;
  timezone?: string;
  address?: string;
  location?: { coordinates?: number[] };
  public_profile_pictures?: string[] | string | null;
  private_profile_pictures?: string[] | string | null;
  video_url?: string;
  marital_status?: string;
  children?: string;
  education?: string;
  smoking?: string;
  drinking?: string;
  pets?: string;
  religion?: string;
  zodiac_sign?: string;
  height_cm?: number;
  body_type?: string;
  activity_level?: string;
  hair_color?: string;
  eye_color?: string;
  ethnicity?: string;
  profile_questions?: { question_key: string; question: string; answer: string | null }[];
  lovetype?: string;
  lovetype_title?: string;
  lovetype_matches?: string[];
  lovetype_group?: string;
  lovetype_fullform?: string;
  lovetype_love_statement?: string;
  love_scores?: Record<string, number>;
  love_traits?: string[];
  love_quiz_score?: number;
  loveQ_level?: string;
  loveQ_free_description?: string;
  loveQ_paid_description?: string;
  step_count?: number;
  is_sign_up_complete?: boolean;
  is_email_verified?: boolean;
  is_complete_profile?: boolean;
  is_photo_uploaded?: boolean;
  is_video_uploaded?: boolean;
  is_compatiblity_profile_completed?: boolean;
  is_love_type_completed?: boolean;
  is_love_quiz_completed?: boolean;
  lovetype_answers?: LoveTypeAnswer[];
  loveq_answers?: LoveQAnswer[];
}

export type Audience = "selected" | "all";

export type NotificationRequest = { title: string; body: string } & (
  | { all: true; user_ids?: never }
  | { user_ids: string[]; all?: never }
);

export interface DeliveryCounts {
  sent: number;
  failed: number;
}
