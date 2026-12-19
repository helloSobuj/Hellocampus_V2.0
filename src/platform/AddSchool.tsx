import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Icon, Modal, useLocale } from "../shared/ui";
import { plans, type SchoolDraft } from "./demo";
import { districts } from "./map/bangladesh";
import { schoolTypes } from "./SchoolProfile";

type Fields = Omit<SchoolDraft, "profile"> &
  Omit<SchoolDraft["profile"], "logo">;
type TextField =
  | "name"
  | "code"
  | "city"
  | "phone"
  | "email"
  | "adminName"
  | "adminEmail"
  | "adminPhone";

async function prepareLogo(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 160 / Math.max(bitmap.width, bitmap.height));
    const image = document.createElement("canvas");
    image.width = Math.max(1, Math.round(bitmap.width * scale));
    image.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = image.getContext("2d");
    if (!context) throw new Error("logo");
    context.drawImage(bitmap, 0, 0, image.width, image.height);
    return image.toDataURL("image/png");
  } finally {
    bitmap.close();
  }
}

export function AddSchool({
  close,
  create,
}: {
  close: () => void;
  create: (school: SchoolDraft) => void;
}) {
  const { t, bn } = useLocale();
  const {
    register,
    watch,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({
    defaultValues: {
      plan: "Free",
      brandColor: "#14532d",
      district: "",
      type: "",
    },
  });
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState("");
  const brandColor = watch("brandColor");
  const required = t("This field is required", "এই ঘরটি পূরণ করুন");
  const validLogo = (candidate: File) =>
    ["image/png", "image/jpeg", "image/webp"].includes(candidate.type) &&
    candidate.size <= 2 * 1024 * 1024;

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function field(
    name: TextField,
    label: string,
    type = "text",
    mandatory = false,
  ) {
    return (
      <label className="school-field">
        {label}
        {mandatory && <span aria-hidden="true"> *</span>}
        <input
          className="input"
          type={type}
          required={mandatory}
          maxLength={type === "tel" ? 30 : 100}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? name + "-error" : undefined}
          {...register(name, {
            setValueAs: (value: string) => value.trim(),
            validate: (value) => !mandatory || !!value || required,
          })}
        />
        {errors[name] && (
          <small id={name + "-error"} role="alert">
            {errors[name]?.message}
          </small>
        )}
      </label>
    );
  }

  async function submit(values: Fields) {
    if (logoError) return;
    let logo: string | undefined;
    if (file) {
      try {
        logo = await prepareLogo(file);
      } catch {
        setLogoError(
          t(
            "This image could not be read. Choose a different file.",
            "ছবিটি পড়া যায়নি। অন্য একটি ফাইল বাছুন।",
          ),
        );
        return;
      }
    }
    const { name, city, district, plan, adminEmail, ...profile } = values;
    try {
      create({
        name,
        city,
        district,
        plan,
        profile: { ...profile, adminEmail: adminEmail.toLowerCase(), logo },
      });
    } catch {
      setError("root", {
        message: t(
          "Could not save to browser storage. Try again or choose a smaller logo.",
          "ব্রাউজারে সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন অথবা ছোট লোগো বাছুন।",
        ),
      });
    }
  }

  return (
    <Modal
      title={t("Add school", "স্কুল যোগ করুন")}
      close={() => {
        if (!isSubmitting) close();
      }}
      className="school-form-modal"
    >
      <form className="school-form" onSubmit={handleSubmit(submit)}>
        <small>
          {t("Fields marked * are required.", "* চিহ্নিত ঘরগুলো পূরণ করুন।")}
        </small>
        <fieldset>
          <legend>{t("School information", "স্কুলের তথ্য")}</legend>
          <div className="school-form-grid">
            {field("name", t("School name", "স্কুলের নাম"), "text", true)}
            <label className="school-field">
              {t("School type", "স্কুলের ধরন")} *
              <select className="input" required {...register("type")}>
                <option value="">{t("Select type", "ধরন বাছুন")}</option>
                {schoolTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {t(type.english, type.bangla)}
                  </option>
                ))}
              </select>
            </label>
            {field("code", t("EIIN / school code", "EIIN / স্কুল কোড"))}
            <label className="school-field">
              {t("Subscription plan", "সাবস্ক্রিপশন প্ল্যান")}
              <select className="input" {...register("plan")}>
                {plans.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </label>
            {field("phone", t("School phone", "স্কুলের ফোন"), "tel")}
            {field("email", t("School email", "স্কুলের ইমেইল"), "email")}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t("Location", "অবস্থান")}</legend>
          <div className="school-form-grid">
            <label className="school-field">
              {t("District", "জেলা")} *
              <select className="input" required {...register("district")}>
                <option value="">{t("Select district", "জেলা বাছুন")}</option>
                {districts.map((district) => (
                  <option key={district.name} value={district.name}>
                    {bn ? district.bangla : district.name}
                  </option>
                ))}
              </select>
            </label>
            {field("city", t("Area / upazila", "এলাকা / উপজেলা"), "text", true)}
            <label className="school-field school-field-wide">
              {t("Full address", "পূর্ণ ঠিকানা")} *
              <textarea
                className="input"
                rows={3}
                required
                maxLength={350}
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? "address-error" : undefined}
                {...register("address", {
                  setValueAs: (value: string) => value.trim(),
                  validate: (value) => !!value || required,
                })}
              />
              {errors.address && (
                <small id="address-error" role="alert">
                  {errors.address.message}
                </small>
              )}
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>{t("Branding", "ব্র্যান্ডিং")}</legend>
          <div className="school-form-grid">
            <div className="school-upload">
              <label className="school-field">
                {t("School logo", "স্কুলের লোগো")}
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  aria-describedby="logo-help"
                  onChange={(event) => {
                    const candidate = event.target.files?.[0];
                    setLogoError("");
                    if (candidate && !validLogo(candidate)) {
                      event.target.value = "";
                      setFile(undefined);
                      setPreview("");
                      setLogoError(
                        t(
                          "Choose a PNG, JPEG or WebP image up to 2 MB.",
                          "সর্বোচ্চ ২ এমবি PNG, JPEG বা WebP ছবি বাছুন।",
                        ),
                      );
                      return;
                    }
                    setFile(candidate);
                    setPreview("");
                  }}
                />
                <small id="logo-help">
                  {t(
                    "PNG, JPEG or WebP · up to 2 MB",
                    "PNG, JPEG বা WebP · সর্বোচ্চ ২ এমবি",
                  )}
                </small>
              </label>
              {preview && (
                <span className="avatar school-logo">
                  <img src={preview} alt={t("Logo preview", "লোগোর প্রিভিউ")} />
                </span>
              )}
              {(file || logoError) && (
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    if (fileInput.current) fileInput.current.value = "";
                    setFile(undefined);
                    setPreview("");
                    setLogoError("");
                  }}
                >
                  {t("Remove logo", "লোগো সরান")}
                </button>
              )}
              {logoError && (
                <small className="school-form-error" role="alert">
                  {logoError}
                </small>
              )}
            </div>
            <label className="school-field">
              {t("Brand color", "ব্র্যান্ডের রং")}
              <span className="school-color-input">
                <input type="color" {...register("brandColor")} />
                <output>{brandColor}</output>
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>{t("School admin login", "স্কুল অ্যাডমিন লগইন")}</legend>
          <small>
            {t(
              "The login account will be activated when Supabase authentication is connected.",
              "Supabase লগইন সংযুক্ত হলে অ্যাকাউন্ট সক্রিয় করা যাবে।",
            )}
          </small>
          <div className="school-form-grid">
            {field("adminName", t("Admin name", "অ্যাডমিনের নাম"), "text", true)}
            {field("adminEmail", t("Login email", "লগইন ইমেইল"), "email", true)}
            {field("adminPhone", t("Admin phone", "অ্যাডমিনের ফোন"), "tel")}
          </div>
        </fieldset>

        {errors.root && (
          <p className="school-form-error" role="alert">
            {errors.root.message}
          </p>
        )}
        <div className="school-form-actions">
          <button type="button" onClick={close} disabled={isSubmitting}>
            {t("Cancel", "বাতিল")}
          </button>
          <button
            className="btn-primary"
            disabled={isSubmitting || !!logoError}
            type="submit"
          >
            <Icon name="floppy-disk" bold />{" "}
            {isSubmitting
              ? t("Saving…", "সংরক্ষণ হচ্ছে…")
              : t("Save school", "স্কুল সংরক্ষণ করুন")}
          </button>
        </div>
      </form>
    </Modal>
  );
}
