export interface SampleInput {
  id: string;
  label: string;
  language: string;
  text: string;
}

/** Example *inputs* only (WhatsApp-forward style). These are not results. */
export const SAMPLE_INPUTS: SampleInput[] = [
  {
    id: "rbi-2000",
    label: "₹2000 note forward",
    language: "English",
    text:
      "URGENT!!! RBI has announced that all ₹2000 notes will become completely INVALID from tomorrow midnight. Banks will refuse to exchange them after that. My cousin who works in SBI confirmed it. Share this with every family group before it is too late!!",
  },
  {
    id: "nasa-dark",
    label: "NASA darkness rumour",
    language: "हिन्दी",
    text:
      "सावधान! नासा ने पुष्टि की है कि अगले महीने लगातार 3 दिन तक पूरी दुनिया में अंधेरा रहेगा। इस दौरान सभी मोबाइल नेटवर्क और इंटरनेट बंद रहेंगे। यह संदेश अपने सभी परिवार वालों को तुरंत भेजें।",
  },
  {
    id: "whatsapp-ticks",
    label: "WhatsApp monitoring rule",
    language: "Hinglish",
    text:
      "Bhai suno, government ne naya rule nikala hai — kal se WhatsApp aur calls sab record honge aur seedha PMO monitor karega. 3 blue tick ka matlab hai government ne message padh liya, aur 1 red tick matlab aap par action hoga. Sabko forward karo, koi political message mat bhejna!",
  },
  {
    id: "chandrayaan",
    label: "Chandrayaan-3 landing",
    language: "English",
    text:
      "Proud moment: ISRO's Chandrayaan-3 lander touched down near the Moon's south pole on 23 August 2023, making India the first country ever to land in that region and only the fourth country to soft-land on the Moon.",
  },
];
