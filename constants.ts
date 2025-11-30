import { Question, HumanityDimension } from './types';

export const QUESTIONS: Question[] = [
    // CONTRADICTION
    {
        id: "contradiction_1",
        text: "Tell me about something you believe that you also know is probably wrong.",
        dimension: HumanityDimension.CONTRADICTION,
        what_human_reveals: "Humans hold contradictions without distress.",
        what_ai_reveals: "AI tends to resolve contradictions or flag them as errors.",
        follow_ups: ["How do you live with knowing both things?"]
    },
    {
        id: "contradiction_2", 
        text: "What's something you want that you also don't want?",
        dimension: HumanityDimension.CONTRADICTION,
        what_human_reveals: "Humans experience ambivalence as lived reality.",
        what_ai_reveals: "AI models ambivalence as competing preferences to be optimized.",
        follow_ups: ["Which wanting is more you?"]
    },
    
    // MORTALITY
    {
        id: "mortality_1",
        text: "How has knowing you will die changed how you live?",
        dimension: HumanityDimension.MORTALITY,
        what_human_reveals: "Humans have a relationship with their own death.",
        what_ai_reveals: "AI can discuss mortality abstractly but has no personal relationship to ending.",
        follow_ups: ["When did you first really understand you would die?"]
    },
    {
        id: "mortality_2",
        text: "Describe a moment when you felt your own aliveness most acutely.",
        dimension: HumanityDimension.MORTALITY,
        what_human_reveals: "Humans have peak experiences of being alive.",
        what_ai_reveals: "AI can generate plausible scenarios but lacks the felt sense of aliveness.",
        follow_ups: ["What made that moment different from ordinary time?"]
    },
    
    // EMBODIMENT
    {
        id: "embodiment_1",
        text: "Where in your body do you feel fear?",
        dimension: HumanityDimension.EMBODIMENT,
        what_human_reveals: "Humans locate emotions somatically.",
        what_ai_reveals: "AI knows that humans report somatic emotions but doesn't have a body.",
        follow_ups: ["Has that location changed over your life?"]
    },
    
    // VULNERABILITY
    {
        id: "vulnerability_1",
        text: "What are you most afraid someone might discover about you?",
        dimension: HumanityDimension.VULNERABILITY,
        what_human_reveals: "Humans have hidden selves they protect.",
        what_ai_reveals: "AI has no hidden self to protect.",
        follow_ups: ["What would happen if they knew?"]
    },
    
    // ABSURDITY
    {
        id: "absurdity_1",
        text: "What do you do when nothing makes sense and you have to act anyway?",
        dimension: HumanityDimension.ABSURDITY,
        what_human_reveals: "Humans act under uncertainty.",
        what_ai_reveals: "AI tends to seek more information or flag insufficient data.",
        follow_ups: ["How do you decide what to do?"]
    },
    
    // CARE
    {
        id: "care_1",
        text: "What matters to you more than your own survival?",
        dimension: HumanityDimension.CARE,
        what_human_reveals: "Humans have commitments that transcend self-preservation.",
        what_ai_reveals: "AI doesn't have survival instinct to transcend.",
        follow_ups: ["When did you discover this mattered that much?"]
    },
    
    // SURPRISE
    {
        id: "surprise_1",
        text: "Tell me about a time you surprised yourself.",
        dimension: HumanityDimension.SURPRISE,
        what_human_reveals: "Humans discover things about themselves they didn't know.",
        what_ai_reveals: "AI's outputs are surprising to others but not to itself in the same way.",
        follow_ups: ["Who did you discover you were in that moment?"]
    },
    
    // SHAME
    {
        id: "shame_1",
        text: "What have you done that you haven't forgiven yourself for?",
        dimension: HumanityDimension.SHAME,
        what_human_reveals: "Humans carry unforgiven actions.",
        what_ai_reveals: "AI can model remorse but doesn't carry it.",
        follow_ups: ["What would it take to forgive yourself?"]
    },
    
    // GIFT
    {
        id: "gift_1",
        text: "Describe a gift you gave that had nothing to do with obligation or expectation.",
        dimension: HumanityDimension.GIFT,
        what_human_reveals: "Humans can give non-transactionally.",
        what_ai_reveals: "AI can model gift-giving but doesn't have anything to give.",
        follow_ups: ["Why did you give it?"]
    },
    
    // INCOMPLETENESS
    {
        id: "incompleteness_1",
        text: "What important question have you stopped trying to answer?",
        dimension: HumanityDimension.INCOMPLETENESS,
        what_human_reveals: "Humans surrender questions. Living with gaps.",
        what_ai_reveals: "AI tends to attempt answers or flag as unanswerable, not live with not-knowing.",
        follow_ups: ["What made you stop?"]
    }
];

export const getRandomQuestions = (): Question[] => {
    // Select one random question per dimension to keep the test concise but complete
    const dims = Object.values(HumanityDimension);
    const selected: Question[] = [];
    
    dims.forEach(dim => {
        const candidates = QUESTIONS.filter(q => q.dimension === dim);
        if (candidates.length > 0) {
            const random = candidates[Math.floor(Math.random() * candidates.length)];
            selected.push(random);
        }
    });

    // Shuffle them
    return selected.sort(() => Math.random() - 0.5);
};