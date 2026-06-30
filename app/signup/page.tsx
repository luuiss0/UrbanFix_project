// app/signup/page.tsx
import SignupForm from "@/components/forms/SignupForm";

export default function SignupPage() {
  return (
    <section className="flex items-center justify-center min-h-screen bg-slate-50 p-6">
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm max-w-lg w-full p-8">
        <SignupForm />
      </div>
    </section>
  );
}
