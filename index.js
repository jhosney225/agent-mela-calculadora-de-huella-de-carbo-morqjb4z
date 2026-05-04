
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (prompt) => {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
};

// Datos de emisiones de CO2 por actividad (kg CO2 por unidad)
const emissionFactors = {
  // Transporte
  car: 0.21, // por km
  bus: 0.089, // por km
  train: 0.041, // por km
  airplane: 0.255, // por km
  motorcycle: 0.11, // por km

  // Energía del hogar
  electricity: 0.233, // por kWh
  natural_gas: 2.04, // por m³
  heating_oil: 2.68, // por litro

  // Alimentos
  beef: 27.0, // por kg
  pork: 12.1, // por kg
  chicken: 6.9, // por kg
  fish: 12.6, // por kg
  dairy: 1.23, // por kg
  vegetables: 0.2, // por kg
  fruits: 0.3, // por kg

  // Consumo
  clothing: 8.0, // por kg
  electronics: 50.0, // por kg
  paper: 1.5, // por kg
};

class CarbonFootprintCalculator {
  constructor() {
    this.conversationHistory = [];
    this.userActivities = {
      transport: [],
      home_energy: [],
      diet: [],
      shopping: [],
    };
    this.totalEmissions = 0;
  }

  async chat(userMessage) {
    this.conversationHistory.push({
      role: "user",
      content: userMessage,
    });

    const systemPrompt = `You are a helpful Carbon Footprint Calculator Assistant. Your role is to:
1. Help users calculate their personal carbon footprint
2. Ask about their daily activities, transportation, energy use, diet, and consumption habits
3. Provide estimates of CO2 emissions based on their activities
4. Suggest ways to reduce their carbon footprint
5. Be conversational and encouraging

When calculating emissions, use these factors:
- Car: 0.21 kg CO2/km
- Bus: 0.089 kg CO2/km
- Train: 0.041 kg CO2/km
- Airplane: 0.255 kg CO2/km
- Electricity: 0.233 kg CO2/kWh
- Natural gas: 2.04 kg CO2/m³
- Heating oil: 2.68 kg CO2/liter
- Beef: 27 kg CO2/kg
- Chicken: 6.9 kg CO2/kg
- Fish: 12.6 kg CO2/kg
- Vegetables: 0.2 kg CO2/kg

Start by greeting the user and asking about their main areas of interest (transportation, home energy, diet, shopping).
When the user provides information, calculate the emissions and maintain a running total.
After each calculation, suggest one way they could reduce their footprint.`;

    const response = await client.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      system: systemPrompt,
      messages: this.conversationHistory,
    });

    const assistantMessage = response.content[0].text;
    this.conversationHistory.push({
      role: "assistant",
      content: assistantMessage,
    });

    return assistantMessage;
  }

  calculateEmissions(activity, value, unit) {
    if (activity in emissionFactors) {
      const emissions = emissionFactors[activity] * value;
      this.totalEmissions += emissions;
      return emissions;
    }
    return 0;
  }

  getTotalEmissions() {
    return this.totalEmissions.toFixed(2);
  }

  getEmissionBreakdown() {
    const breakdown = {
      total_kg_co2: parseFloat(this.getTotalEmissions()),
      total_metric_tons: (this.totalEmissions / 1000).toFixed(3),
      annual_estimate: (this.totalEmissions * 365).toFixed(2),
    };
    return breakdown;
  }
}

async function main() {
  const calculator = new CarbonFootprintCalculator();

  console.log("🌍 Carbon Footprint Calculator");
  console.log("================================");
  console.log(
    "Welcome! Let's calculate your personal carbon footprint together."
  );
  console.log(
    'Type "quit" to exit or "report" to see your emissions breakdown.\n'
  );

  // Initial greeting from assistant
  const greeting = await calculator.chat(
    "Hello! I want to calculate my carbon footprint. Can you help me?"
  );
  console.log("Assistant:", greeting);
  console.log();

  // Interactive conversation loop
  while (true) {
    const userInput = await question("You: ");

    if (userInput.toLowerCase() === "quit") {
      console.log("\nThank you for using the Carbon Footprint Calculator!");
      const breakdown = calculator.getEmissionBreakdown();
      console.log("\n📊 Your Carbon Footprint Summary:");
      console.log(`Total calculated: ${breakdown.total_kg_co2} kg CO2`);
      console.log(`Metric tons: ${breakdown.total_metric_tons}`);
      console.log(`Annual estimate: ${breakdown.annual_estimate} kg CO2/year`);
      rl.close();
      break;
    }

    if (userInput.toLowerCase() === "report") {
      const breakdown = calculator.getEmissionBreakdown();
      console.log("\n📊 Your Carbon Footprint Report:");
      console.log(`Total calculated: ${breakdown.total_kg_co2} kg CO