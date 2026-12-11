import fs from 'fs';
import path from 'path';
import SectionReveal from "@/components/animations/SectionReveal";
import AnimatedTitle from "@/components/animations/AnimatedTitle";
import CertificationsGallery from "./CertificationsGallery";

const FEATURED_AWS_CERTS = [
  {
    title: "AWS Certified AI Practitioner",
    badge: "/images/aws-ai-badge.png",
    badgeAlt: "AWS Certified AI Practitioner Badge",
    pill: "Foundational · AI & ML",
    issued: "Jul 2026 — Jul 2029",
    description:
      "Validates understanding of AI, ML, and generative AI concepts, methods, and strategies on AWS, including selecting and applying responsible AI/ML technologies.",
    verifyUrl:
      "https://www.credly.com/badges/fea7d702-f891-48fd-8f07-35d609725ded/public_url",
    verifyCode: "3223d409e4264e819e6f09cc255de947",
  },
  {
    title: "AWS Certified Cloud Practitioner",
    badge: "/images/aws-cloud-badge.png",
    badgeAlt: "AWS Certified Cloud Practitioner Badge",
    pill: "Foundational · Cloud",
    issued: "Aug 2026 — Aug 2029",
    description:
      "Validates foundational fluency in AWS Cloud concepts, core services, security, architecture, pricing, and support for modern production applications.",
    verifyUrl: "https://aws.amazon.com/verification",
    verifyCode: "8a40369c620942209fbf5495a8944449",
  },
];

export default function Certifications() {
  const certsDir = path.join(process.cwd(), 'public', 'certificates');
  let certFiles: string[] = [];

  try {
    if (fs.existsSync(certsDir)) {
      certFiles = fs.readdirSync(certsDir)
        .filter((file) => /\.(jpg|jpeg|png|webp|avif)$/i.test(file));
    }
  } catch (err) {
    console.error("Error reading certificates directory:", err);
  }

  // Format filenames gracefully into readable titles
  const certificates = certFiles.map((file) => {
    const rawName = file.replace(/\.[^/.]+$/, ""); // strip extension
    const title = rawName
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
    return {
      filename: file,
      title: title,
      path: `/certificates/${encodeURIComponent(file)}`,
    };
  });

  // If the folder is empty or couldn't be read, hide the section entirely
  if (certificates.length === 0) return null;

  return (
    <section
      id="certifications"
      className="pt-8 pb-32 relative overflow-hidden bg-section-education"
      aria-label="Certifications"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <SectionReveal className="text-center mb-10">
          <span className="text-accent font-mono tracking-widest uppercase text-sm mb-4 block">
            07. Credentials
          </span>
          <AnimatedTitle
            text1="Licenses &"
            text2="Certifications"
            className="mb-4 justify-center"
          />
          <p className="text-muted max-w-2xl mx-auto text-lg leading-relaxed">
            Click any certificate to view the high-resolution version. This gallery automatically integrates new credentials as I earn them.
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-primary to-accent rounded-full mx-auto mt-6" />
        </SectionReveal>

        {/* Featured Credentials - Dual AWS Foundational Certifications */}
        <div className="mb-16 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {FEATURED_AWS_CERTS.map((cert) => (
            <div
              key={cert.title}
              className="glass p-6 md:p-8 rounded-3xl border border-accent/20 hover:border-accent/50 transition-colors shadow-2xl relative overflow-hidden group flex flex-col justify-between"
            >
              {/* Subtle background glow */}
              <div className="absolute top-0 right-0 w-56 h-56 bg-accent/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/20 transition-all pointer-events-none" />

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10 h-full">
                <div className="w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cert.badge}
                    alt={cert.badgeAlt}
                    className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(var(--accent),0.45)] group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 text-center sm:text-left flex flex-col h-full">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-3">
                    <span className="inline-block px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-xs font-mono">
                      {cert.pill}
                    </span>
                    <span className="text-xs font-mono text-muted">
                      {cert.issued}
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-main mb-2">
                    {cert.title}
                  </h3>
                  <p className="text-muted text-sm leading-relaxed mb-5 flex-1">
                    {cert.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 justify-center sm:justify-start mt-auto">
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 bg-accent text-inverseText text-sm font-bold rounded-xl hover:scale-105 transition-transform inline-flex items-center gap-2 shadow-lg shadow-accent/20"
                    >
                      <i className="fas fa-check-circle" /> Verify Credential
                    </a>
                    <span className="text-[11px] font-mono text-muted/80 break-all">
                      ID: {cert.verifyCode}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* The cool scattered gallery grid effect */}
        <CertificationsGallery certificates={certificates} />
      </div>
    </section>
  );
}
