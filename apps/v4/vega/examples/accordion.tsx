import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "../ui/accordion";

const questions = [
  {
    value: "devices",
    label: "How many screens can I watch on at once?",
    answer: "Up to four at the same time on the Premium plan, and two on Standard.",
  },
  {
    value: "downloads",
    label: "Can I download titles to watch offline?",
    answer: "Yes. Most titles can be downloaded on phones and tablets, and stay available for 30 days.",
  },
  {
    value: "cancel",
    label: "How do I cancel my plan?",
    answer: "Cancel any time from Account › Plan. You keep watching until the end of your billing period.",
  },
];

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["devices"]} style={{ width: "min(28rem, 100%)" }}>
      {questions.map((question) => (
        <AccordionItem key={question.value} value={question.value}>
          <AccordionHeader>
            <AccordionTrigger>{question.label}</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <p>{question.answer}</p>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
