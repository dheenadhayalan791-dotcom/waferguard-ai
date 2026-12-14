import type { ReactNode } from "react";
import { Flow } from "../components/ui";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card space-y-3"><h2 className="font-medium text-white">{title}</h2>{children}</section>
);

export default function About() {
  return (
    <div className="space-y-5">
      <h1 className="h-page">Methodology</h1>
      <Section title="Inspection workflow">
        <Flow steps={["Image Acquisition", "Image Preprocessing", "Feature Extraction", "Classification", "Performance Evaluation"]} />
        <p className="text-sm text-slate-400">Wafer images are captured, cleaned and normalised, converted into features (or learned automatically by a CNN), classified, and then evaluated against labelled data.</p>
      </Section>
      <Section title="Traditional machine learning">
        <Flow steps={["LBP", "HOG", "GLCM"]} /><Flow steps={["KNN", "SVM", "Random Forest"]} />
        <p className="text-sm text-slate-400">LBP captures local texture, HOG captures edge direction and GLCM captures texture statistics. These hand-crafted features feed classic classifiers.</p>
      </Section>
      <Section title="Convolutional neural network (CNN)">
        <Flow steps={["Input", "Convolution", "ReLU", "Pooling", "Fully Connected", "Softmax", "Classification"]} />
        <p className="text-sm text-slate-400">Convolution layers learn visual patterns directly from pixels, ReLU adds non-linearity, pooling reduces size, and softmax converts scores into class probabilities.</p>
      </Section>
      <Section title="Honesty note">
        <p className="text-sm text-slate-400">Until a trained model is connected, the backend runs in DEMO MODE and outputs are placeholders. Reported accuracies are reference values, not measured by this app.</p>
      </Section>
    </div>
  );
}
