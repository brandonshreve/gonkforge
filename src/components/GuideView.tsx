import type { GuideSection } from "../data/strategy";
import { BulletList, Callout, DataTable, Section } from "./Controls";

export function GuideView({ sections }: { sections: GuideSection[] }) {
  return (
    <>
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
