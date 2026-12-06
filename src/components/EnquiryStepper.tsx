import Link from "next/link";
import { Check, ClipboardList, FileCheck2, ShoppingBag } from "lucide-react";

export function EnquiryStepper({
  activeStep,
}: {
  activeStep: 1 | 2 | 3;
}) {
  const steps = [
    { num: 1, label: "Cart", href: "/cart", icon: ShoppingBag },
    { num: 2, label: "Details", href: "/enquiry/details", icon: ClipboardList },
    { num: 3, label: "Review", href: "/enquiry/summary", icon: FileCheck2 },
  ];

  return (
    <div className="max-w-xl mx-auto mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = activeStep > step.num;
          const isCurrent = activeStep === step.num;
          return (
            <div key={step.num} className="flex items-center flex-1 last:flex-none">
              <Link
                href={step.href}
                className="flex flex-col items-center gap-1.5 group"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                    isCurrent
                      ? "bg-[#FACC15] border-[#FACC15] text-[#111111]"
                      : isCompleted
                      ? "bg-[#111111] border-[#111111] text-[#FACC15]"
                      : "bg-white border-zinc-200 text-zinc-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    isCurrent || isCompleted ? "text-[#111111]" : "text-zinc-400"
                  }`}
                >
                  {step.label}
                </span>
              </Link>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-3 -mt-5 ${
                    activeStep > step.num ? "bg-[#111111]" : "bg-zinc-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
