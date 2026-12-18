import { ISection } from "@/utils/interfaces";
import { selectHeaderSections } from "@/features/navigation/headerMenu";
import { ResponsiveHeader } from "../ResponsiveHeader";

const HeaderSection = ({ content }: { content: ISection[] }) => {
  const orderedContent = selectHeaderSections(content);

  return (
    <header className="sticky top-0 left-0 z-50 bg-white">
      <ResponsiveHeader content={orderedContent} />
    </header>
  );
};

export default HeaderSection;
