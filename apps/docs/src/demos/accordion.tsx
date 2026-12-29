import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const questions = [
  { value: "own", question: "Who owns the code?", answer: "You do: the CLI copies it in." },
  { value: "tailwind", question: "Do I need Tailwind?", answer: "No. Styles are StyleX." },
  { value: "update", question: "How do updates work?", answer: "You diff and merge them by hand." },
];

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["own"]}>
      {questions.map(({ value, question, answer }) => (
        <AccordionItem key={value} value={value}>
          {/* headingLevel fits the trigger into the page's heading outline. */}
          <AccordionTrigger headingLevel={2}>{question}</AccordionTrigger>
          <AccordionContent>{answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
