import { homepageSections } from "../sections/HomePageSections";
import SectionRenderer from "../sections/SectionRenderer";

export default function Homepage() {
  return (
    <div className="min-h-screen text-slate-100 font-['Poppins']">
      {homepageSections.map((section, i) => (
        <SectionRenderer key={i} section={section} />
      ))}

      <div className="h-24" />
    </div>
  );
}