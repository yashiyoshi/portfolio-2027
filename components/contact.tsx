import type { getCats, getContact } from "@/lib/content";
import { ContactForm } from "./contact-form";
import { CatLineup } from "./section-cat";

type ContactProps = {
  contact: Awaited<ReturnType<typeof getContact>>;
  cats: Awaited<ReturnType<typeof getCats>>["items"];
  showForm: boolean;
};

export function Contact({ contact, cats, showForm }: ContactProps) {
  return (
    <div className="relative pt-10">
      <div aria-hidden="true" className="rule absolute inset-x-0 top-0" />
      <h2 className="text-heading text-3xl font-semibold tracking-tight">{contact.heading}</h2>
      <p className="text-accent mt-2">{contact.subheading}</p>
      <p className="mt-6 max-w-prose leading-relaxed whitespace-pre-line">{contact.body}</p>
      {showForm && (
        <ContactForm
          email={contact.email}
          buttonLabel={contact.formButton}
          successMessage={contact.formSuccess}
          errorMessage={contact.formError}
        />
      )}
      {(contact.email || cats.length > 0) && (
        <div className={`with-cat ${showForm ? "mt-10" : "mt-6"}`}>
          <div className="contact-line">
          {contact.email && (
            <p className="contact-email">
              {showForm && <span className="text-muted mb-2 block text-sm">Or email me directly</span>}
              <a
                href={`mailto:${contact.email}`}
                className="text-heading decoration-accent hover:text-highlight hover:decoration-highlight text-lg font-medium break-all underline decoration-1 underline-offset-8 transition-colors duration-200 sm:text-xl"
              >
                {contact.email}
              </a>
            </p>
          )}
            {cats.length > 0 && <CatLineup cats={cats} />}
          </div>
        </div>
      )}
    </div>
  );
}
