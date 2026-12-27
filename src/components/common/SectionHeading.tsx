interface SectionHeadingProps {
  title: string;
}

export const SectionHeading = ({ title }: SectionHeadingProps) => (
  <h2 className="text-foreground mt-6 mb-3 text-lg font-semibold sm:mt-8">
    {title}
  </h2>
);
