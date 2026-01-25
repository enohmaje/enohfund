import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AlertCircle, ArrowRight } from "lucide-react";

const faqs = [
  {
    question: "Is this an investment?",
    answer: "No. Contributions are support, not equity. You are backing runway, not buying ownership in any venture.",
  },
  {
    question: "Will I get my money back?",
    answer: "No repayment is promised. If surplus is generated, it may be recycled into the fund to support others — but there is no guarantee of financial returns.",
  },
  {
    question: "Why start with yourself?",
    answer: "Because proof requires accountability. Ground Zero creates a real case study. By starting with myself, I can demonstrate exactly what this model does — or doesn't — achieve.",
  },
  {
    question: "Will you support others in the future?",
    answer: "If this model works, yes. Expansion comes after proof. The goal is to validate the approach first, then scale it to support other talented builders.",
  },
  {
    question: "How often will updates be shared?",
    answer: "Monthly. You'll receive honest documentation of progress, learnings, attempts, and outcomes — including failures.",
  },
  {
    question: "What happens if the experiment fails?",
    answer: "Failure is documented as honestly as success. The fund values transparency over performance. If something doesn't work, you'll know exactly what happened and why.",
  },
];

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-secondary/50 via-background to-accent/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-serif text-foreground">About the Fund</h1>
            <p className="text-lg text-muted-foreground">
              Understanding what this is, what it isn't, and how it works.
            </p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl font-serif text-foreground">What This Is</h2>
            <div className="prose prose-lg text-muted-foreground">
              <p>
                The Enoh Fund is an experiment in funding talent early — before polish, before scale, before certainty.
              </p>
              <p>
                It starts with one person. If it works, it expands.
              </p>
              <p>
                The core thesis is simple: talented builders often fail not because they lack skill or ideas, but because survival pressure prevents consistent execution. By providing runway, we remove that pressure and create space for focused work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Scope & Boundaries */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-start gap-4 p-6 bg-amber-500/10 border border-amber-500/20 rounded-xl mb-8">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-foreground mb-2">Important: Scope & Boundaries</h3>
                <p className="text-sm text-muted-foreground">
                  Please read and understand the following before contributing.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl font-serif text-foreground">What You Should Know</h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">This fund provides runway, not investment capital.</strong> You are supporting a person's ability to execute, not buying into a company.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Contributions are not loans.</strong> There is no expectation or structure for repayment.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">No repayment is promised.</strong> Your contribution is a form of support and belief, not a financial transaction with expected returns.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">No financial returns are guaranteed.</strong> If surplus is generated, it may be recycled into the fund — but this is not promised.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Funds may support stability, tools, environment changes, and execution needs.</strong> Use of funds is bounded by the goal of enabling sustained execution.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Supporters participate with full awareness.</strong> By contributing, you acknowledge these terms.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-serif text-foreground mb-8">Frequently Asked Questions</h2>
            
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-card border border-border rounded-lg px-6"
                >
                  <AccordionTrigger className="text-left font-medium hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary/5 via-secondary/30 to-accent/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h2 className="text-2xl font-serif text-foreground">Have more questions?</h2>
            <p className="text-muted-foreground">
              Feel free to reach out directly or book a call.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link to="/talk">
                  Talk to Enoh
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/fund">Fund $1,000</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
