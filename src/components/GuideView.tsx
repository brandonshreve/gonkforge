import { PAGE_COPY } from "../data/nav";
import type { GuideSection, GuideTab } from "../data/strategy";
import { BulletList, Callout, DataTable, Section } from "./Controls";
import { PageHeader } from "./PageHeader";

export function GuideView({ tab, sections }: { tab: GuideTab; sections: GuideSection[] }) {
  const copy = PAGE_COPY[tab];
  return (
    <>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      {sections.map((section) => (
        <Section key={section.heading} heading={section.heading}>
          {section.blocks.map((block, index) => {
            if (block.type === "text") return <p key={index}>{block.text}</p>;
            if (block.type === "callout") {
              return (
                <Callout key={index} lead={block.lead}>
                  <p>{block.text}</p>
                </Callout>
              );
            }
            if (block.type === "list") return <BulletList key={index} items={block.items} />;
            return <DataTable key={index} columns={block.columns} rows={block.rows} align={block.align} />;
          })}
        </Section>
      ))}
    </>
  );
}
