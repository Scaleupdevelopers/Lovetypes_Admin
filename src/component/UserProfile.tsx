import { Component, useCallback, useEffect, type ReactNode } from "react";
import { Modal } from "react-bootstrap";
import { getUser } from "../Action/action";
import { AdminError } from "../coreFIles/helper";
import { useAdminData } from "../coreFIles/useAdminData";
import type { LoveTypeAnswer, UserProfile, UserSummary } from "../types/admin";

export function localTime(value: string) {
  if (!value) return "—";
  const time = new Date(value);
  return Number.isFinite(time.getTime()) ? time.toLocaleString() : "—";
}

export function Status({ status }: Pick<UserSummary, "status">) {
  const labels = { active: "Active", inactive: "Inactive", banned: "Suspended" };
  return <span className={`status-badge status-${status ?? "unknown"}`}>{labels[status] ?? "Unknown"}</span>;
}

export function mediaUrl(value: unknown) {
  if (typeof value !== "string" || !value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return;
  }
}

function photoUrls(value: unknown): string[] {
  // Some profiles store the gallery as a single URL or a JSON-encoded list.
  if (typeof value === "string" && value.trimStart().startsWith("[")) {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  const photos = Array.isArray(value) ? value : [value];
  return photos.map(mediaUrl).filter(url => url !== undefined);
}

function Photos({ photos, label }: { photos: string[]; label: string }) {
  if (!photos.length) return null;
  return (
    <div className="profile-photos">
      {photos.map((url, index) => (
        <a key={index} href={url} target="_blank" rel="noreferrer">
          <img src={url} alt={`${label} ${index + 1}`} loading="lazy" referrerPolicy="no-referrer" />
        </a>
      ))}
    </div>
  );
}

// Older records can contain a single value where the current API returns a list.
function scalarText(value: unknown): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number" || typeof value === "string") return String(value);
  return "";
}

function fieldText(value: unknown): string {
  return Array.isArray(value) ? value.map(scalarText).filter(Boolean).join(", ") : scalarText(value);
}

function groupedText(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return fieldText(value);
  return Object.entries(value).flatMap(([label, item]) => {
    const text = fieldText(item);
    return text ? [`${label} ${text}`] : [];
  }).join(", ");
}

function answerRows<T extends object>(items?: T[]): T[] {
  if (!Array.isArray(items)) return [];
  return items.filter(item => item !== null && typeof item === "object" && !Array.isArray(item));
}

function Fields({ values }: { values: Record<string, unknown> }) {
  return (
    <dl className="profile-fields">
      {Object.entries(values).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{fieldText(value) || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

function optionText({ question_id: question, selected_option }: LoveTypeAnswer) {
  if (!question) return selected_option;
  if (selected_option === question.option_a_label) return question.option_a_text;
  if (selected_option === question.option_b_label) return question.option_b_text;
  return selected_option;
}

function Answers({ items }: { items: { question?: string; answer?: string; order?: number }[] }) {
  if (!items.length) return <p>No answers yet.</p>;
  return (
    <ol className="profile-answers">
      {items.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity)).map((item, index) => (
        <li key={index}>
          <strong>{scalarText(item.question) || "Question unavailable"}</strong>
          <p>{fieldText(item.answer) || "—"}</p>
        </li>
      ))}
    </ol>
  );
}

export function ProfileContent({ user }: { user: UserProfile }) {
  const video = mediaUrl(user.video_url);
  const publicPhotos = photoUrls(user.public_profile_pictures);
  const privatePhotos = photoUrls(user.private_profile_pictures);
  const avatar = mediaUrl(user.profile_photo) ?? publicPhotos[0];
  return (
    <div className="profile-content">
      <div className="profile-summary">
        {avatar && <Photos photos={[avatar]} label="Profile photo" />}
        <div>
          <h3>{scalarText(user.name) || "Unnamed user"}</h3>
          <p>{scalarText(user.email)}</p>
          <Status status={user.status} />
        </div>
      </div>
      <details open>
        <summary>Basic details</summary>
        <Fields values={{
          Age: user.age, "Date of birth": typeof user.date_of_birth === "string" ? user.date_of_birth.replace(/\//g, "-") : "",
          Joined: localTime(user.created_at), Plan: user.subscription_plan,
          "Subscription status": user.subscription_status, City: user.city, Gender: user.gender,
          "Looking for": user.looking_for, Language: user.app_language, "Time zone": user.timezone,
          Address: user.address, "Longitude, latitude": user.location?.coordinates,
        }} />
      </details>
      <details>
        <summary>Media</summary>
        <p>Public photos ({publicPhotos.length})</p>
        <Photos photos={publicPhotos} label="Public photo" />
        <p>Private photos ({privatePhotos.length})</p>
        <Photos photos={privatePhotos} label="Private photo" />
        {video ? <video src={video} controls preload="none" /> : <p>No video uploaded.</p>}
      </details>
      <details>
        <summary>Lifestyle and appearance</summary>
        <Fields values={{
          "Marital status": user.marital_status, Children: user.children, Education: user.education,
          Smoking: user.smoking, Drinking: user.drinking, Pets: user.pets, Religion: user.religion,
          "Zodiac sign": user.zodiac_sign, "Height (cm)": user.height_cm, "Body type": user.body_type,
          "Activity level": user.activity_level, "Hair color": user.hair_color,
          "Eye color": user.eye_color, Ethnicity: user.ethnicity,
        }} />
      </details>
      <details>
        <summary>Profile prompts</summary>
        <Answers items={answerRows(user.profile_questions).map(prompt => ({
          question: prompt.question || prompt.question_key, answer: prompt.answer,
        }))} />
      </details>
      <details>
        <summary>LoveType and quiz answers</summary>
        <Fields values={{
          LoveType: user.lovetype, Title: user.lovetype_title, Matches: groupedText(user.lovetype_matches),
          Group: user.lovetype_group, "Full form": user.lovetype_fullform,
          "Love statement": user.lovetype_love_statement, Scores: groupedText(user.love_scores), Traits: user.love_traits,
        }} />
        <Answers items={answerRows(user.lovetype_answers).map(answer => ({
          order: answer.question_id?.question_number, question: answer.question_id?.question_text,
          answer: optionText(answer),
        }))} />
      </details>
      <details>
        <summary>LoveQ and ratings</summary>
        <Fields values={{
          Score: user.love_quiz_score, Level: user.loveQ_level,
          "Free description": user.loveQ_free_description, "Paid description": user.loveQ_paid_description,
        }} />
        <Answers items={answerRows(user.loveq_answers).map(({ question_id, rating }) => ({
          order: question_id?.order, question: question_id?.question_text,
          answer: Number.isInteger(rating) && rating >= 1 && rating <= 10 ? `${rating}/10` : undefined,
        }))} />
      </details>
      <details>
        <summary>Onboarding progress</summary>
        <Fields values={{
          Step: user.step_count, "Sign-up complete": user.is_sign_up_complete,
          "Email verified": user.is_email_verified, "Profile complete": user.is_complete_profile,
          "Photo uploaded": user.is_photo_uploaded, "Video uploaded": user.is_video_uploaded,
          "Compatibility profile complete": user.is_compatiblity_profile_completed,
          "LoveType complete": user.is_love_type_completed, "LoveQ complete": user.is_love_quiz_completed,
        }} />
      </details>
    </div>
  );
}

class ProfileBoundary extends Component<{ children: ReactNode; onRetry: () => void }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert">
        <p>This profile could not be displayed. Retry or close it to view another user.</p>
        <button className="btn btn-secondary" onClick={this.props.onRetry}>Retry</button>
      </div>
    );
  }
}

interface ProfileDialogProps {
  id: string;
  onClose: () => void;
  onMissing: (id: string) => void;
  onSuspend?: (user: UserSummary) => void;
}

export default function ProfileDialog({ id, onClose, onMissing, onSuspend }: ProfileDialogProps) {
  const load = useCallback((signal: AbortSignal) => getUser(id, signal), [id]);
  const { data, error, reload } = useAdminData(load);

  useEffect(() => {
    if (error instanceof AdminError && error.status === 404) onMissing(id);
  }, [error, id, onMissing]);

  return (
    <Modal show onHide={onClose} centered scrollable size="lg" aria-labelledby="profile-title">
      <Modal.Header closeButton><Modal.Title id="profile-title">User details</Modal.Title></Modal.Header>
      <Modal.Body>
        {error ? (
          <div role="alert">
            <p>{error.message}</p>
            <button className="btn btn-secondary" onClick={reload}>Retry</button>
          </div>
        ) : data ? (
          <ProfileBoundary key={id} onRetry={reload}>
            <ProfileContent user={data} />
          </ProfileBoundary>
        ) : <p role="status">Loading profile…</p>}
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-secondary" onClick={onClose}>Close</button>
        {onSuspend && data && data.status !== "banned" && (
          <button className="btn btn-danger" onClick={() => onSuspend(data)}>Suspend</button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
