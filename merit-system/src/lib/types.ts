export type Role = "student" | "council";
export type Category = "college" | "university" | "national";

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "college", label: "College Merit" },
  { value: "university", label: "University Merit" },
  { value: "national", label: "National Merit" },
];

export function categoryLabel(category: Category) {
  return CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

export type Profile = {
  id: string;
  matric_no: string;
  full_name: string;
  role: Role;
};

export type Activity = {
  id: number;
  name: string;
  category: Category;
  points: number;
  created_at: string;
};
