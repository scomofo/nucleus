export type ModuleId =
  | "atom"
  | "radioactivity"
  | "fission"
  | "chain"
  | "reactor"
  | "families"
  | "waste"
  | "context";

export type LabId = "atom" | "halflife" | "fission" | "reactor";

export type QuizQuestion = {
  id: string;
  prompt: string;
  choices: string[];
  answer: number;
  why: string;
};

export type LessonSection = {
  heading: string;
  body: string[];
  callout?: { title: string; body: string; tone?: "note" | "warn" };
};

export type CourseModule = {
  id: ModuleId;
  number: string;
  title: string;
  dek: string;
  minutes: number;
  lab: LabId | null;
  sections: LessonSection[];
  quiz: QuizQuestion[];
};

export const MODULES: CourseModule[] = [
  {
    id: "atom",
    number: "01",
    title: "The atom",
    dek: "Identify an element, count its neutrons and see why splitting a nucleus can release energy.",
    minutes: 12,
    lab: "atom",
    sections: [
      {
        heading: "Inside an atom",
        body: [
          "Nearly all of an atom’s mass lies in its nucleus, a tiny region at the center. A nucleus contains positively charged protons and usually some neutrons, which carry no electric charge. A proton or neutron has about 1,800 times the mass of an electron.",
          "Negatively charged electrons occupy a much larger region around the nucleus. We call it an electron cloud because we can describe where we are likely to find an electron, but we cannot draw a fixed path for it. The rings in an atom diagram help us count electrons in energy levels.",
          "Electrons determine how atoms form chemical bonds. A chemical reaction, such as burning a fuel, rearranges those bonds. A nuclear reaction changes the nucleus itself.",
        ],
      },
      {
        heading: "Elements and isotopes",
        body: [
          "Count the protons in a nucleus to identify the element. This count is the atomic number, written Z. Every carbon nucleus has six protons. Every uranium nucleus has 92.",
          "Atoms of the same element with different numbers of neutrons are called isotopes. Neutrons help bind the nucleus together, and the ratio of protons to neutrons affects its stability. Carbon-12, with six neutrons, is stable. Carbon-14, with eight, decays over time.",
          "The number after the element name is the mass number, A. It counts the protons and neutrons together. Subtract 92 from 235 to find the 143 neutrons in uranium-235. Uranium-238 has 146 neutrons. Try changing the neutron count in the lab while keeping the proton count fixed.",
        ],
      },
      {
        heading: "Why splitting a nucleus can release energy",
        body: [
          "The strong nuclear force attracts protons and neutrons at very short distances. To separate a nucleus into all of its individual particles, we would have to supply energy. That amount is its binding energy.",
          "When a uranium nucleus splits, the smaller nuclei that form are more tightly bound on average per particle. Together, the products have slightly less mass than the starting particles. The difference appears as energy, mostly in the motion of the fragments. Einstein’s equation E = mc² relates this change in mass to the energy released.",
        ],
        callout: {
          title: "Two routes to tighter binding",
          body: "Nuclei near iron and nickel have some of the highest binding energies per particle. Splitting very heavy nuclei can release energy, as can joining very light ones. The first process is fission. The second, fusion, powers the Sun.",
        },
      },
    ],
    quiz: [
      {
        id: "a1",
        prompt: "What determines which chemical element an atom is?",
        choices: [
          "The number of neutrons",
          "The number of protons",
          "The number of electrons in the outer shell",
          "The atom’s total mass number A",
        ],
        answer: 1,
        why: "Proton number (Z) is the element. Neutrons make isotopes; electrons govern chemistry and charge state.",
      },
      {
        id: "a2",
        prompt: "Uranium-235 and uranium-238 are different because they have different:",
        choices: [
          "Proton counts",
          "Electron shell structures",
          "Neutron counts",
          "Chemical reactivities in water",
        ],
        answer: 2,
        why: "Both have 92 protons (they are uranium). U-235 has 143 neutrons; U-238 has 146.",
      },
      {
        id: "a3",
        prompt: "Why does splitting a uranium nucleus release energy?",
        choices: [
          "The fragments are more tightly bound, so mass converts to energy",
          "Electrons fall into lower orbitals",
          "The strong force is turned off",
          "Neutrons decay into protons instantly",
        ],
        answer: 0,
        why: "Fragments sit higher on the binding-energy curve than uranium. The mass difference appears as kinetic energy and radiation.",
      },
      {
        id: "a4",
        prompt: "Where is nearly all of an atom’s mass?",
        choices: [
          "Spread evenly through the electron cloud",
          "In the nucleus",
          "In chemical bonds",
          "In the outermost electrons",
        ],
        answer: 1,
        why: "Protons and neutrons are about 1,800 times heavier than an electron. The nucleus is tiny and holds the mass.",
      },
    ],
  },
  {
    id: "radioactivity",
    number: "02",
    title: "Radioactivity",
    dek: "Use half-life to predict how many radioactive nuclei remain in a sample.",
    minutes: 14,
    lab: "halflife",
    sections: [
      {
        heading: "What a nucleus can emit",
        body: [
          "An unstable nucleus can change spontaneously, releasing energy as particles or electromagnetic waves. This process is radioactive decay. The resulting nucleus may be stable, or it may decay again.",
          "An alpha particle consists of two protons and two neutrons. A sheet of paper stops it. If you inhale material that emits alpha particles, those particles can deposit much of their energy in a small area of lung tissue.",
          "In one form of beta decay, a neutron becomes a proton and the nucleus emits an electron and an antineutrino. The electron, called a beta particle, can travel farther through matter than an alpha particle. Gamma rays are high-energy photons that can pass through much thicker material. Dense shielding can reduce the intensity of a gamma beam.",
        ],
      },
      {
        heading: "What a half-life tells us",
        body: [
          "We cannot predict exactly when an individual nucleus will decay. For a large collection of identical radioactive nuclei, we can predict the fraction likely to remain. The half-life is the time it takes for half of the original nuclei to decay, on average.",
          "Iodine-131 has a half-life of about eight days. Start with a million iodine-131 nuclei. After eight days, about 500,000 remain. After another eight days, about 250,000 remain. Two half-lives leave one quarter of the original nuclei.",
          "Compare two samples that start with equal numbers of radioactive nuclei. The isotope with the shorter half-life has more decays per second at first. The isotope with the longer half-life can remain a source of exposure for many years. Both the amount of material and the radiation it emits matter when assessing exposure.",
        ],
        callout: {
          title: "Activity and dose",
          body: "One becquerel (Bq) means one decay per second. The absorbed dose measures energy deposited per kilogram of material, in grays (Gy). Equivalent dose, in sieverts (Sv), also accounts for how different types of radiation affect tissue.",
        },
      },
      {
        heading: "Where exposure happens",
        body: [
          "Radon is a radioactive gas that occurs naturally in soil and rock. It can collect in buildings. When people breathe in radon and its decay products, radiation can reach lung tissue. Long-term exposure increases the risk of lung cancer.",
          "Doctors also use radioactive isotopes in medical imaging. They choose an isotope whose radiation a detector can measure and whose half-life suits the examination.",
          "To estimate a person’s dose, we need to know where the source is, how long the exposure lasts and what material lies between the source and the person. Distance and shielding help reduce external exposure. Preventing inhalation or ingestion addresses a different route into the body.",
        ],
      },
    ],
    quiz: [
      {
        id: "r1",
        prompt: "Which radiation is stopped by a sheet of paper but can harm lung tissue if you inhale its source?",
        choices: ["Gamma", "Neutron", "Alpha", "X-ray"],
        answer: 2,
        why: "Alpha particles travel only a short distance. Inside the body, they can deposit their energy in a small volume of tissue.",
      },
      {
        id: "r2",
        prompt: "For two samples with equal numbers of radioactive nuclei, what does a shorter half-life mean?",
        choices: [
          "The material is harmless",
          "Higher initial activity, with fewer original nuclei remaining later",
          "It cannot be shielded",
          "It must be an actinide",
        ],
        answer: 1,
        why: "More of the original nuclei decay each second at first. The number of those nuclei then falls more quickly. The decay products may still be radioactive.",
      },
      {
        id: "r3",
        prompt: "After two half-lives, what fraction of the original nuclei remain?",
        choices: ["None", "One half", "One quarter", "One eighth"],
        answer: 2,
        why: "Each half-life leaves 50% of what was there. Two half-lives: 25%.",
      },
      {
        id: "r4",
        prompt: "Which statement about dose is most accurate?",
        choices: [
          "Becquerels already tell you the biological harm",
          "Sieverts estimate harm to tissue, weighted by radiation type",
          "All radiation at a given activity is equally dangerous",
          "Shielding does not change dose",
        ],
        answer: 1,
        why: "Activity (Bq) counts decays. Equivalent dose (Sv) folds in radiation weighting and absorbed energy.",
      },
    ],
  },
  {
    id: "fission",
    number: "03",
    title: "Fission",
    dek: "Follow a neutron into uranium-235 and see how the resulting fragments heat the fuel.",
    minutes: 12,
    lab: "fission",
    sections: [
      {
        heading: "From one nucleus to two",
        body: [
          "In late 1938, Otto Hahn and Fritz Strassmann identified barium among the products of exposing uranium to neutrons. Barium is much lighter than uranium. Lise Meitner and Otto Frisch explained the result in early 1939 by showing how the uranium nucleus could split and release energy. They called this process nuclear fission.",
          "In a thermal reactor, a slow neutron can enter a uranium-235 nucleus. The resulting uranium-236 nucleus has extra energy. It can stretch and split into two smaller nuclei, called fission fragments. The event typically releases two or three neutrons as well.",
          "The fragments usually have unequal masses and more neutrons than stable nuclei of the same elements. Many decay rapidly. Their decays account for much of the intense radiation from newly discharged fuel. These decays continue to produce heat after the reactor shuts down.",
        ],
      },
      {
        heading: "How motion becomes heat",
        body: [
          "The two fragments are positively charged, so they repel each other and move apart rapidly. They transfer energy to nearby atoms as they slow down inside the fuel. The kinetic energy of the fragments supplies most of the heat in an operating reactor.",
          "A typical fission of uranium-235 releases about 200 million electron volts (200 MeV) in total. That is a tiny amount for a single event. A reactor produces useful heat because enormous numbers of nuclei split each second.",
          "About 99.3% of natural uranium is uranium-238 (U-238), and roughly 0.7% is uranium-235 (U-235). Slow neutrons readily cause fission in uranium-235. When uranium-238 absorbs a slow neutron, it usually forms uranium-239 without splitting. Many reactors use enriched uranium, which contains a larger share of uranium-235.",
        ],
        callout: {
          title: "Two groups of neutrons",
          body: "Most neutrons released in fission appear almost immediately. These are prompt neutrons. A small fraction come later from the decay of some fission products. These delayed neutrons help determine how quickly reactor power changes.",
        },
      },
    ],
    quiz: [
      {
        id: "f1",
        prompt: "What typically initiates fission of U-235 in a thermal reactor?",
        choices: [
          "A gamma ray",
          "A slow neutron",
          "A high-energy electron",
          "A collision with another uranium nucleus",
        ],
        answer: 1,
        why: "U-235 has a large fission cross-section for thermal (slow) neutrons. That is why reactors use a moderator.",
      },
      {
        id: "f2",
        prompt: "Natural uranium is mostly:",
        choices: ["U-235", "Pu-239", "U-238", "U-233"],
        answer: 2,
        why: "About 99.3% U-238 and 0.7% U-235. Enrichment raises the U-235 fraction for light-water reactors.",
      },
      {
        id: "f3",
        prompt: "The heat in a reactor core comes primarily from:",
        choices: [
          "Burning zirconium cladding",
          "Kinetic energy of fission fragments slowing in the fuel",
          "Electric currents in the coolant",
          "Decay of uranium-238 alone",
        ],
        answer: 1,
        why: "Fragments carry most of the ~200 MeV and thermalize in the ceramic pellet within micrometres.",
      },
      {
        id: "f4",
        prompt: "Why is used fuel intensely radioactive at first?",
        choices: [
          "Leftover U-238 is a strong gamma emitter",
          "Zirconium becomes plutonium",
          "Fission fragments are neutron-rich and decay rapidly",
          "The moderator is activated into uranium",
        ],
        answer: 2,
        why: "Fragments sit far from stability. Their short-lived decays make the first years of spent fuel very hot.",
      },
    ],
  },
  {
    id: "chain",
    number: "04",
    title: "Chain reactions",
    dek: "Track generations of neutrons and see how a reactor keeps power steady.",
    minutes: 14,
    lab: "reactor",
    sections: [
      {
        heading: "Counting generations of neutrons",
        body: [
          "A typical uranium-235 fission releases several neutrons. Some escape the core or enter nuclei without causing fission. Others cause new fissions, which release the next generation of neutrons. This sequence is a chain reaction.",
          "The multiplication factor k compares the number of neutrons in one generation with the number in the previous generation, on average. If 100 neutrons give rise to 100 more, k equals 1. The chain sustains itself. Physicists call this condition critical. A reactor can be critical at low or high power.",
          "When k is below 1, each generation is smaller and the chain fades. When k is above 1, the chain grows. How quickly the power changes also depends on when the next neutrons arrive.",
        ],
      },
      {
        heading: "How a reactor controls power",
        body: [
          "Some fission products release delayed neutrons seconds or even minutes after a split. In normal operation near k = 1, this small fraction can stretch changes in power over seconds or longer. That gives control systems time to respond.",
          "Control rods contain materials that absorb neutrons. Inserting the rods leaves fewer neutrons available to cause fission, lowering k. A scram is a rapid shutdown that quickly inserts the rods.",
          "A moderator slows neutrons through collisions. Slower neutrons are more likely to cause fission in uranium-235. In a light-water reactor, ordinary water acts as both the moderator and the coolant that carries heat away.",
          "Reactivity describes how far the neutron balance is from critical. As uranium fuel heats up, its nuclei move faster. This widens the range of neutron energies at which uranium-238 readily absorbs neutrons without splitting. The effect reduces reactivity and helps limit a rise in power. It is called Doppler feedback.",
        ],
        callout: {
          title: "A delayed response",
          body: "In the reactor lab, move the control rods slightly and watch k and power. The neutron balance changes first. Fuel temperature takes longer to respond, and the warmer or cooler fuel then affects that balance.",
        },
      },
    ],
    quiz: [
      {
        id: "c1",
        prompt: "A reactor is critical when:",
        choices: [
          "k is much greater than 1",
          "k equals 1",
          "All control rods are withdrawn",
          "The core is at melting point",
        ],
        answer: 1,
        why: "k = 1 means each generation of neutrons exactly replaces the last. Power can still be high or low; criticality is about balance, not temperature.",
      },
      {
        id: "c2",
        prompt: "What gives control systems time to respond to small changes in reactor power near criticality?",
        choices: [
          "Reactors use no uranium",
          "Delayed neutrons stretch the timescale to seconds",
          "Reactors have no neutrons",
          "The turbine absorbs the chain reaction",
        ],
        answer: 1,
        why: "Some fission products release neutrons after a delay. Near criticality, those neutrons can stretch the response time of the chain reaction to seconds or longer.",
      },
      {
        id: "c3",
        prompt: "Control rods reduce k primarily by:",
        choices: [
          "Cooling the fuel",
          "Absorbing neutrons",
          "Speeding neutrons up",
          "Enriching the uranium",
        ],
        answer: 1,
        why: "Strong absorbers (boron, cadmium, hafnium) steal neutrons from the chain.",
      },
      {
        id: "c4",
        prompt: "The Doppler effect in hot fuel tends to:",
        choices: [
          "Increase reactivity as temperature rises",
          "Decrease reactivity as temperature rises",
          "Turn U-238 into U-235",
          "Stop all gamma emission",
        ],
        answer: 1,
        why: "As the fuel heats up, uranium-238 can absorb neutrons across a wider range of energies. This reduces the number available for fission.",
      },
    ],
  },
  {
    id: "reactor",
    number: "05",
    title: "Inside a reactor",
    dek: "Trace the path from hot fuel to spinning turbines and electricity on the grid.",
    minutes: 16,
    lab: "reactor",
    sections: [
      {
        heading: "Fuel, cladding and coolant",
        body: [
          "Most nuclear power plants use heat to make steam. The steam turns a turbine, which drives an electrical generator. The process begins in the reactor core, where fission heats the fuel.",
          "In a typical light-water reactor, the fuel takes the form of small ceramic pellets of uranium dioxide (UO₂). A sealed tube, usually made of a zirconium alloy, holds a stack of pellets. This tube is the cladding. It keeps the fuel and most radioactive fission products separate from the surrounding water.",
          "Together, the pellets and their tube form a fuel rod. Groups of rods form assemblies. Water flows between the rods, collects heat through the cladding and carries it out of the core.",
        ],
      },
      {
        heading: "Two water loops",
        body: [
          "The pressurized water reactor (PWR) is the most common type of power reactor. Its primary loop circulates water through the core. The water can reach about 300 °C and still stay liquid because the system holds it under high pressure. A component called the pressurizer helps maintain that pressure.",
          "The hot primary water flows through tubes in a steam generator. Heat passes through the tube walls and boils water in a separate, lower-pressure loop. This arrangement keeps the turbine steam separate from the primary coolant, which can become radioactive.",
          "After the steam turns the turbine, a condenser cools it back into liquid water. Pumps return that water to the steam generator. A separate cooling system carries away the heat that the plant could not convert into electricity.",
        ],
      },
      {
        heading: "Keeping radioactive material contained",
        body: [
          "Several barriers help confine radioactive material. The ceramic fuel and its cladding hold much of it inside each rod. The reactor vessel and connected piping contain the primary coolant. A surrounding containment structure limits releases if that system develops a leak.",
          "Operators monitor temperature, pressure and water levels to check whether heat is leaving the core as intended. Backup cooling systems can take over if the normal path for removing heat becomes unavailable.",
        ],
        callout: {
          title: "Why cooling continues after shutdown",
          body: "During shutdown, control rods absorb enough neutrons to stop the self-sustaining chain reaction. Radioactive fission products continue to decay and release heat. This decay heat decreases over time, but without cooling it can still damage the fuel.",
        },
      },
    ],
    quiz: [
      {
        id: "p1",
        prompt: "In a PWR, why are there two water loops?",
        choices: [
          "To double the uranium inventory",
          "So turbine steam does not contact primary coolant",
          "Because steam cannot spin a generator",
          "To moderate neutrons in the turbine hall",
        ],
        answer: 1,
        why: "Primary coolant can become radioactive. The walls of the steam generator tubes let heat pass between the water loops while keeping the two fluids apart.",
      },
      {
        id: "p2",
        prompt: "Fuel pellets in most power reactors are:",
        choices: [
          "Metallic uranium cubes",
          "Ceramic uranium dioxide",
          "Liquid uranium hexafluoride",
          "Pure plutonium metal",
        ],
        answer: 1,
        why: "UO₂ ceramic handles high temperature and retains most fission products inside the pellet.",
      },
      {
        id: "p3",
        prompt: "After shutdown, a core still needs cooling because of:",
        choices: [
          "Residual fission of U-238",
          "Pump friction",
          "Decay heat from fission products",
          "The turbine’s inertia",
        ],
        answer: 2,
        why: "Short-lived fragments continue to dump heat. Removing it is the job of residual-heat removal and emergency cooling.",
      },
      {
        id: "p4",
        prompt: "Cladding in a light-water reactor is typically:",
        choices: ["Lead", "Concrete", "Zirconium alloy", "Graphite"],
        answer: 2,
        why: "Zirconium alloys are reasonably transparent to neutrons and hold the pellets in the coolant stream.",
      },
    ],
  },
  {
    id: "families",
    number: "06",
    title: "Reactor families",
    dek: "Compare how reactors slow neutrons, move heat and produce steam.",
    minutes: 14,
    lab: null,
    sections: [
      {
        heading: "Where the water boils",
        body: [
          "Two common reactor designs use ordinary water, also called light water. In a pressurized water reactor (PWR), the water flowing through the core stays liquid. It transfers heat to a separate water loop to make steam.",
          "In a boiling water reactor (BWR), some water boils inside the core. Equipment above the core removes droplets from the steam before it flows directly to the turbine. The design eliminates the separate steam generator, but the turbine system needs precautions because its steam comes from the reactor.",
        ],
      },
      {
        heading: "Different ways to manage neutrons",
        body: [
          "A moderator slows neutrons, while a coolant removes heat. These jobs can fall to different materials. Some gas-cooled reactors use graphite as the moderator and helium as the coolant.",
          "Canadian CANDU reactors use heavy water as a moderator. Its hydrogen atoms contain a neutron as well as a proton. Heavy water absorbs fewer neutrons than ordinary water, leaving enough available to sustain fission with natural uranium fuel.",
          "Fast reactors omit the moderator to keep neutrons at high energies. Many use liquid sodium to carry heat away while slowing neutrons very little. Some designs can produce more new fuel than they consume, a process called breeding. Uranium-238 can absorb a neutron and eventually become plutonium-239 (Pu-239), which can itself undergo fission.",
        ],
      },
      {
        heading: "Smaller reactors and a different energy source",
        body: [
          "A small modular reactor (SMR) is generally designed to produce up to 300 megawatts of electricity per module. The idea is to build major components in a factory and assemble them on site. Some designs use light water, while others use different coolants. Whether repeated production lowers costs depends on the design and the number of units built.",
          "Fusion releases energy by combining light nuclei. A leading design for a fusion plant uses two isotopes of hydrogen, deuterium and tritium. Deuterium occurs naturally in water. Tritium is radioactive and scarce, so a future plant using this fuel would need a reliable way to produce more of it.",
          "Researchers have demonstrated fusion reactions. Commercial power plants that deliver net electricity from fusion have yet to enter service. Challenges include sustaining the reaction, maintaining materials exposed to energetic neutrons and producing enough electricity to run the plant with power left over for the grid.",
        ],
      },
    ],
    quiz: [
      {
        id: "y1",
        prompt: "A BWR differs from a PWR mainly because:",
        choices: [
          "It uses no uranium",
          "Water boils in the core and steam goes to the turbine",
          "It cannot produce electricity",
          "It has no control rods",
        ],
        answer: 1,
        why: "BWR: one loop, boiling in-core. PWR: pressurized liquid primary plus steam generators.",
      },
      {
        id: "y2",
        prompt: "CANDU reactors are notable for:",
        choices: [
          "Requiring 90% enriched uranium",
          "Using heavy water and natural uranium",
          "Having no moderator",
          "Being fusion devices",
        ],
        answer: 1,
        why: "Heavy water absorbs fewer neutrons than ordinary water. That leaves enough neutrons to sustain the chain reaction in natural uranium.",
      },
      {
        id: "y3",
        prompt: "A fast reactor has no moderator in order to:",
        choices: [
          "Keep neutrons energetic enough to breed and fission efficiently in U-238/Pu cycles",
          "Make steam without a turbine",
          "Eliminate radioactivity",
          "Avoid all coolant",
        ],
        answer: 0,
        why: "Fast neutrons allow some reactors to produce more new fissile fuel than they consume. Sodium can carry away heat while slowing neutrons very little.",
      },
      {
        id: "y4",
        prompt: "Which statement about fusion power is fair today?",
        choices: [
          "It already supplies a large share of world electricity",
          "The underlying physics is unknown",
          "Net-electric commercial plants are not operating; the engineering remains",
          "It produces the same actinide waste as fission",
        ],
        answer: 2,
        why: "Fusion physics is real. A durable, net-electric, maintainable power plant is not yet a commercial object.",
      },
    ],
  },
  {
    id: "waste",
    number: "07",
    title: "Fuel, waste, safety",
    dek: "Follow fuel after it leaves the reactor and learn what past accidents taught engineers.",
    minutes: 18,
    lab: "halflife",
    sections: [
      {
        heading: "From uranium ore to spent fuel",
        body: [
          "Processing uranium ore produces a concentrate known as yellowcake. For most light-water reactors, further processing increases the proportion of uranium-235. Fuel manufacturers turn the enriched uranium into ceramic pellets and seal them inside fuel rods.",
          "Over several years in the core, the fuel composition changes. Fission consumes some of the fuel and creates products that absorb neutrons. Operators periodically replace a portion of the fuel assemblies. The removed assemblies are called spent fuel.",
        ],
      },
      {
        heading: "Storage and disposal",
        body: [
          "Freshly removed fuel gives off intense radiation and decay heat. A pool of water shields workers from radiation and carries away heat. After several years, the assemblies may be cool enough to transfer to a dry cask. These containers use metal and often concrete to shield the fuel. Natural air circulation removes heat without pumps, allowing monitored storage for decades.",
          "After a few centuries, most of the original cesium-137 and strontium-90 in spent fuel has decayed. Actinides such as plutonium and americium then account for much of the potential harm if spent fuel enters the body. Some fission products also persist for very long periods.",
          "For permanent disposal, a deep geological repository combines waste containers, engineered barriers and stable rock to limit the movement of radioactive material. Some countries recover usable material from spent fuel. The radioactive waste that remains still needs long-term isolation.",
        ],
        callout: {
          title: "Defense in depth",
          body: "Plants use several layers of protection. For example, a shutdown system can stop the chain reaction, independent cooling systems can remove the remaining heat, and containment can limit a release if fuel suffers damage.",
        },
      },
      {
        heading: "What happened in three major accidents",
        body: [
          "At Three Mile Island (TMI) in the United States in 1979, a valve stuck open and coolant escaped. Operators had difficulty interpreting the instruments. Cooling remained inadequate after shutdown and part of the core melted. The accident led to changes in operator training and control room design.",
          "At Chernobyl in 1986, an RBMK reactor was operating under unstable conditions during a test. As steam bubbles formed in the coolant, reactivity increased. Reactor design flaws and operating decisions contributed to a rapid power surge that destroyed the reactor. The plant lacked a full containment structure comparable to that of a typical PWR. A fire helped spread radioactive material over a wide area.",
          "At Fukushima Daiichi in Japan in 2011, the operating reactors shut down after an earthquake. The tsunami flooded backup power equipment. With cooling impaired, decay heat caused severe damage and fuel melted in three reactors. The accident highlighted the need to protect multiple sources of power and cooling from the same hazard.",
        ],
      },
      {
        heading: "Assessing risks over time",
        body: [
          "A plant’s safety assessment considers how often equipment might fail, what the consequences could be and which systems would still work. The three accidents illustrate why designers consider combinations of failures as well as individual faults.",
          "Communities also face decisions about evacuation, the disruption of medical care, cleanup and the use of land after an accident. These effects are difficult to capture in a single measure such as deaths per unit of electricity.",
        ],
      },
    ],
    quiz: [
      {
        id: "w1",
        prompt: "After a few centuries, which materials typically dominate the hazard if spent fuel is ingested?",
        choices: [
          "Iodine-131",
          "Tritium in the cladding",
          "Actinides such as plutonium and americium",
          "Steam from residual water",
        ],
        answer: 2,
        why: "As many fission products decay away, long-lived actinides account for much of the potential dose from ingestion. Actual exposure depends on whether material reaches people.",
      },
      {
        id: "w2",
        prompt: "Decay heat accidents (TMI, Fukushima) are primarily about:",
        choices: [
          "A nuclear explosion in the core",
          "Loss of cooling after the chain reaction is stopped",
          "Control rods ejecting from the vessel",
          "Fusion of hydrogen in the pressurizer",
        ],
        answer: 1,
        why: "Fission can be stopped with rods; fragments keep heating. Without heat removal, fuel can melt.",
      },
      {
        id: "w3",
        prompt: "Chernobyl’s severity is tied in large part to:",
        choices: [
          "A standard PWR containment failing",
          "RBMK design features plus no comparable containment, during an unstable test",
          "A meteor strike",
          "Enrichment to weapons grade in the core",
        ],
        answer: 1,
        why: "A power surge destroyed the reactor. The lack of full containment and a fire contributed to the large release of radioactive material.",
      },
      {
        id: "w4",
        prompt: "Dry casks are used to:",
        choices: [
          "Enrich uranium",
          "Store cooled spent fuel passively for decades",
          "Moderate neutrons in a BWR",
          "Hide fusion waste",
        ],
        answer: 1,
        why: "After pool cooling, air-cooled steel-and-concrete casks provide passive shielding and heat rejection.",
      },
    ],
  },
  {
    id: "context",
    number: "08",
    title: "The energy picture",
    dek: "Compare electricity sources by emissions, output, cost and waste over their lifetimes.",
    minutes: 12,
    lab: null,
    sections: [
      {
        heading: "Comparing emissions and output",
        body: [
          "A lifecycle estimate counts greenhouse gases released during construction, fuel production, operation and decommissioning. Dividing by the electricity generated gives emissions per kilowatt-hour (kWh). This lets us compare plants of different sizes and operating lives.",
          "The IPCC estimates used in the comparison chart give median lifecycle emissions of about 12 grams of CO₂ equivalent per kWh for nuclear power and 11 for onshore wind. Both are much lower than the figures for natural gas and coal. Individual projects vary.",
          "A plant’s capacity factor compares its actual electricity production with what it could generate at full rated power over the same period. A 100-megawatt plant running at full power for 24 hours produces 2,400 megawatt-hours. If it produces 1,800 instead, its capacity factor for that day is 75%.",
          "A high capacity factor means a plant produces a large share of its potential output. Nuclear plants often operate for long stretches between refueling outages. Wind and solar production depend on local weather and the time of day. Grid planners also need to know when demand peaks and what other sources are available then.",
        ],
      },
      {
        heading: "Why construction time matters",
        body: [
          "A new nuclear plant requires substantial spending before it sells any electricity. During construction, interest accumulates on borrowed money. Delays can raise the cost of a project even when fuel prices stay the same.",
          "Some recent projects in the United States and Europe used a design for the first time after long gaps in reactor construction. Manufacturers and construction teams had to rebuild skills and supply chains. Design changes and rework added cost and time. Repeating a design can help teams apply what they have learned, though local conditions and financing still matter.",
        ],
      },
      {
        heading: "Comparing impacts on communities",
        body: [
          "For the same amount of electricity, the volume of spent nuclear fuel is small compared with the volume of ash from burning coal. Spent fuel needs shielding, cooling at first and isolation from people and the environment for a long time. The comparison also needs to account for mining waste from both fuel supplies.",
          "The comparison chart includes estimates of deaths from air pollution and accidents per terawatt-hour of electricity. These estimates depend on how researchers count long-term effects. They leave out other consequences, such as displacement after an accident.",
          "To evaluate a proposal for a particular grid, ask when the electricity is needed, how soon the plant could open, who pays if construction takes longer and how the community would manage waste.",
        ],
      },
    ],
    quiz: [
      {
        id: "x1",
        prompt: "IPCC median lifecycle emissions for nuclear are closest to:",
        choices: [
          "Coal (hundreds of g CO₂eq/kWh)",
          "Wind and nuclear, both around 10–15 g CO₂eq/kWh",
          "Unabated gas",
          "Zero by definition, so not measured",
        ],
        answer: 1,
        why: "Nuclear and wind sit at the low end of lifecycle estimates. Construction, mining, and fuel cycle are included.",
      },
      {
        id: "x2",
        prompt: "A high capacity factor means:",
        choices: [
          "The plant is inefficient",
          "The plant produces a large share of its potential output over time",
          "Fuel is weapons-grade",
          "Waste has a short half-life",
        ],
        answer: 1,
        why: "Capacity factor measures the share of possible electrical output produced over time. Two plants with the same rated power can produce different amounts of electricity each year.",
      },
      {
        id: "x3",
        prompt: "Recent cost overruns in some Western projects are most associated with:",
        choices: [
          "The price of uranium ore",
          "First-of-a-kind builds and lost manufacturing learning",
          "Gamma rays damaging the turbine",
          "The mass of the fuel pellets",
        ],
        answer: 1,
        why: "Fuel is a small part of nuclear’s cost. Capital, schedule, and one-off engineering dominate.",
      },
      {
        id: "x4",
        prompt: "Which comparison is most accurate?",
        choices: [
          "Nuclear waste volume is large compared with coal ash for the same energy",
          "Nuclear waste volume is small; isolation time is the hard part",
          "Nuclear plants emit CO₂ from the core",
          "Capacity factor of nuclear is similar to rooftop solar",
        ],
        answer: 1,
        why: "Spent fuel occupies relatively little space compared with coal ash for the same electricity output. Some of its radioactive components persist for thousands of years or longer.",
      },
    ],
  },
];

export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m])) as Record<
  ModuleId,
  CourseModule
>;

export function isModuleId(id: string): id is ModuleId {
  return Object.hasOwn(MODULE_BY_ID, id);
}

export type GlossaryEntry = { term: string; def: string };

export const GLOSSARY: GlossaryEntry[] = [
  { term: "Actinide", def: "A heavy element in the actinide series (uranium, plutonium, americium…). Long-lived components of spent fuel." },
  { term: "Alpha particle", def: "A helium-4 nucleus ejected in some decays. Short range; hazardous mainly if inhaled or ingested." },
  { term: "Becquerel (Bq)", def: "One nuclear decay per second. A measure of activity, not of biological dose." },
  { term: "Beta particle", def: "An electron or positron emitted when a neutron changes to a proton or vice versa." },
  { term: "Binding energy", def: "Energy that would be required to take a nucleus apart into free nucleons. The source of fission and fusion yields." },
  { term: "BWR", def: "Boiling water reactor: water boils in the core and steam drives the turbine." },
  { term: "CANDU", def: "Canadian deuterium-uranium reactor: heavy-water moderator, often natural uranium fuel, online refueling." },
  { term: "Capacity factor", def: "Actual electrical output over a period divided by output if the plant had run at full rating the whole time." },
  { term: "Cladding", def: "The metal tube, usually a zirconium alloy, that holds fuel pellets and separates them from coolant." },
  { term: "Containment", def: "The robust building around the reactor designed to keep radioactive material inside during accidents." },
  { term: "Control rod", def: "A neutron-absorbing rod used to raise or lower reactivity. A scram inserts them fully." },
  { term: "Critical", def: "A self-sustaining chain reaction, k = 1. Not a synonym for dangerous or for high power." },
  { term: "Cross-section", def: "An effective area measuring how likely a nucleus is to interact with a neutron in a given way." },
  { term: "Decay heat", def: "Heat from radioactive decay of fission products after the chain reaction has stopped." },
  { term: "Delayed neutron", def: "A neutron emitted seconds after fission by certain fragments. Makes reactor control possible." },
  { term: "Doppler feedback", def: "As fuel heats, neutron capture resonances broaden, usually reducing reactivity." },
  { term: "Dose (sievert)", def: "A measure of biological effect of ionizing radiation, weighting absorbed energy by radiation type." },
  { term: "Dry cask", def: "Air-cooled steel and concrete container for spent fuel after it has cooled in a pool." },
  { term: "Enrichment", def: "Raising the fraction of U-235 above the natural 0.7%. Power reactors typically use 3–5%." },
  { term: "Fast reactor", def: "A reactor without a moderator, using energetic neutrons, often able to breed plutonium from U-238." },
  { term: "Fission fragment", def: "One of the two mid-mass nuclei produced when a heavy nucleus splits. Usually highly radioactive." },
  { term: "Gamma ray", def: "A high-energy photon from a nucleus. Penetrating; requires dense shielding." },
  { term: "Half-life", def: "Time for half of a radioactive population to decay. Independent of sample size." },
  { term: "Isotope", def: "Atoms of the same element (same Z) with different neutron numbers." },
  { term: "k-effective", def: "The neutron multiplication factor: average neutrons in one generation that cause a fission in the next." },
  { term: "Moderator", def: "A material that slows neutrons, increasing the chance they fission U-235. Water, heavy water, or graphite." },
  { term: "Nucleus", def: "The tiny, dense core of an atom, made of protons and neutrons." },
  { term: "Pressurizer", def: "A PWR vessel that keeps the primary loop at a controlled high pressure so the water does not boil." },
  { term: "PWR", def: "Pressurized water reactor: liquid primary loop, steam generators, secondary steam to the turbine." },
  { term: "Reactivity", def: "How far k is from 1. Positive reactivity makes power rise." },
  { term: "Scram", def: "Rapid full insertion of control rods to shut the chain reaction down." },
  { term: "SMR", def: "Small modular reactor, typically under 300 MWe, intended for factory production." },
  { term: "Spent fuel", def: "Fuel assemblies after irradiation, containing leftover uranium, plutonium, and fission products." },
  { term: "Thermal neutron", def: "A neutron slowed to energies comparable to the temperature of the moderator — the neutrons that fission U-235 readily." },
  { term: "Void coefficient", def: "How reactivity changes if coolant boils into steam. Negative is stabilizing; a positive coefficient at low power helped make Chernobyl worse." },
  { term: "Yellowcake", def: "U₃O₈ concentrate from milling uranium ore, before conversion and enrichment." },
];

export type EnergyRow = {
  id: string;
  name: string;
  co2: number;
  capacity: number;
  deaths: number;
};

export const ENERGY_ROWS: EnergyRow[] = [
  { id: "nuclear", name: "Nuclear", co2: 12, capacity: 92, deaths: 0.03 },
  { id: "wind", name: "Wind", co2: 11, capacity: 35, deaths: 0.04 },
  { id: "solar", name: "Solar PV", co2: 48, capacity: 25, deaths: 0.02 },
  { id: "hydro", name: "Hydro", co2: 24, capacity: 41, deaths: 1.3 },
  { id: "gas", name: "Gas", co2: 490, capacity: 56, deaths: 2.8 },
  { id: "coal", name: "Coal", co2: 820, capacity: 49, deaths: 24.6 },
];

export const ELEMENT_SYMBOLS =
  "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U".split(
    " ",
  );

export const ELEMENT_NAMES =
  "Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium".split(
    " ",
  );

export function elementAt(z: number) {
  const i = z - 1;
  return {
    z,
    symbol: ELEMENT_SYMBOLS[i] ?? "?",
    name: ELEMENT_NAMES[i] ?? "Unknown",
  };
}
