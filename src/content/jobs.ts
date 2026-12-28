import type { Tag } from "./ecosystem";
import type { Block } from "./events";

/**
 * The Jobs copied from the old site's board on 27 December 2026, and one Qarakal sent since: the source the Jobs
 * seed copies into Payload (src/payload/seed/jobs.ts). The site reads Jobs from Payload; edit them in /admin, not here.
 * The wording is the Companies' own; only spacing, bullets and headings were tidied.
 */
export type JobItem = {
  title: string;
  /** The Company's name in src/content/ecosystem.ts. */
  company: string;
  location: string;
  type: "full-time" | "part-time" | "internship";
  tags: Tag[];
  /** Qarakal's three were off its own careers page, and their links dead, when copied: they come across Closed. */
  state: "open" | "closed";
  applyLink?: string;
  applyEmail?: string;
  /** ISO date it was posted. */
  posted: string;
  /** The old site's id, which the seed finds a Job by. A Job that was never there has a name of its own instead. */
  legacyId: string;
  description: Block[];
  requirements: Block[];
};

export const jobs: JobItem[] = [
  {
    title: "Quantum Device Engineer",
    company: "Qarakal",
    location: "Tel Aviv",
    type: "full-time",
    tags: ["hardware"],
    state: "open",
    applyLink: "https://qarakal.ai/careers/quantum-device-engineer/",
    applyEmail: "careers.6@qarakal.ai",
    posted: "2026-12-27",
    legacyId: "qarakal-quantum-device-engineer",
    description: [
      "Qarakal Quantum is a full-stack quantum computing company developing state-of-the-art systems based on superconducting qubits. We build quantum processing units (QPUs), design innovative circuits, and are focused on advancing algorithms to solve complex computational tasks beyond the limits of classical computing. Join us as we push the boundaries of quantum technology and contribute to shaping the future of quantum computing.",
      { heading: "Job description" },
      "We are seeking a talented Quantum Device Engineer. You will work on the design & simulation of our quantum devices, and collaborate closely with other teams to prepare multi-dimensional superconducting quantum circuits. Your work feeds directly into Qarakal's core technology: next-generation QPUs tailored to run tomorrow's quantum algorithms. Together with the rest of the team, your results will feature scalable, high-coherence architectures, developed in coordination with the Application and Measurement teams to improve Qarakal's QPUs.",
      { heading: "Responsibilities include, but are not limited to" },
      {
        list: [
          "CAD preparation and simulation",
          "Development across teams",
          "Expansion of infrastructure for hierarchical design, optimized simulations, and supporting software",
        ],
      },
      { heading: "General" },
      "Our offices are in Tel Aviv, and our Measurement Facility is located at the Hebrew University of Jerusalem (Givat Ram). For the foreseeable future you will mostly work in Tel Aviv (on-site).",
    ],
    requirements: [
      {
        list: [
          "PhD in physics, EE, or a related field",
          "At least three years' experience in HFSS simulations",
          "Expertise in electrical engineering (microwave/RF circuits)",
          "Ability to thrive in a dynamic environment",
          "Ability to adapt to evolving priorities",
          "Proven successful delivery of complex, long-term R&D projects, including planning, execution, and milestone tracking",
          "Fluent in English and Python",
          "Background in superconductivity and/or solid state: strong advantage",
        ],
      },
    ],
  },
  {
    title: "Quantum Noise Researcher",
    company: "Qarakal",
    location: "Tel Aviv",
    type: "full-time",
    tags: ["software", "error mitigation"],
    state: "open",
    applyLink: "https://qarakal.ai/careers/noisy-quantum-algorithm-developer/",
    applyEmail: "careers.4@qarakal.ai",
    posted: "2026-12-27",
    legacyId: "qarakal-quantum-noise-researcher",
    description: [
      "Qarakal Quantum builds modular, scalable quantum computers based on superconducting qubits, and designs the hardware, algorithms, and applications together.",
      { heading: "What you'll do" },
      {
        list: [
          "Develop novel algorithms for quantum noise suppression, mitigation, and characterization",
          "Design and build scalable software infrastructure to support the quantum operating system",
          "Model and simulate many-body open quantum systems to understand and improve device performance",
          "Implement, benchmark, and extend state-of-the-art methods from the quantum computing literature",
          "Research new methods and contribute to scientific publications, patents, and technical reports",
        ],
      },
      { heading: "General" },
      "Qarakal operates from Tel Aviv and Jerusalem. This role is on-site, primarily in Tel Aviv.",
    ],
    requirements: [
      {
        list: [
          "MSc in physics, electrical engineering, computer science, or equivalent",
          "Strong programming skills (Python or a similar high-level OOP language)",
          "Self-motivated in learning new topics and works well within a team",
        ],
      },
      "Nice to have:",
      {
        list: [
          "PhD in physics, electrical engineering, computer science, or equivalent",
          "Track record of research in quantum information science (publications, conference presentations, or equivalent)",
          "Experience developing scalable scientific software packages, frameworks, or tools",
        ],
      },
    ],
  },
  {
    title: "Senior Photonics Researcher",
    company: "Quantum Source",
    location: "Nes Ziona",
    type: "full-time",
    tags: [],
    state: "open",
    applyEmail: "jobs@qs-labs.com",
    posted: "2026-11-19",
    legacyId: "14729d90-0e8d-4780-8673-25115bf766e5",
    description: [
      "We are looking for an exceptional experimental physicist or engineer to join our Photonics Group and contribute to the development of advanced photonic components for our quantum systems. This role involves hands-on work across design, fabrication, and experimental characterization of integrated photonic devices, in close collaboration with multidisciplinary teams.",
      "Design, build, and experimentally characterize advanced photonic devices and systems:",
      {
        list: [
          "Develop state-of-the-art low-loss photonic interfaces and components",
          "Work on high-performance optical devices for routing, modulation, and control",
          "Build and operate optical setups for precise measurement and performance characterization",
          "Collaborate with cross-functional teams including physics, engineering, and fabrication partners",
          "Contribute to the transition from early-stage prototypes to robust system-level implementations",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "PhD in Physics, Electrical Engineering, or a closely related field",
        ],
      },
      "Strong experimental track record in one or more of:",
      {
        list: [
          "Silicon photonics or related platforms",
          "Electro-optic or high-speed optical devices",
          "Hands-on experience with optical characterization and lab-based experimentation",
          "Proven ability to drive complex experimental projects independently",
          "Strong problem-solving skills and ability to work in a multidisciplinary environment",
        ],
      },
    ],
  },
  {
    title: "Senior FPGA Team Leader",
    company: "Quantum Source",
    location: "Nes Ziona",
    type: "full-time",
    tags: [],
    state: "open",
    applyEmail: "jobs@qs-labs.com",
    posted: "2026-11-19",
    legacyId: "cfef6c02-6fb1-453d-945d-1512ea7a11c2",
    description: [
      "Quantum Source is building a fault-tolerant, compound photon-atom quantum computer. We are a multidisciplinary team combining quantum physics, optics, electronics, FPGA, firmware, and software. We are looking for a Senior FPGA Team Leader to lead our FPGA and electronics development. This is a hands-on leadership role covering FPGA architecture and implementation, PCB development, system integration, and laboratory debugging. The role owns delivery from system requirements through design, manufacturing, bring-up, validation, and integration into the quantum computing platform.",
      {
        list: [
          "Lead the FPGA and electronics development activities, set priorities, review designs, mentor engineers, and ensure high-quality execution.",
          "Own the FPGA architecture, including system partitioning, device selection, HW and SW interfaces, clocking, synchronization.",
          "Remain hands-on in RTL design, FPGA SoC and IP integration, simulation, synthesis, implementation, timing closure, and on-chip debugging.",
          "Plan and track milestones, identify technical risks and dependencies, and coordinate FPGA and electronics delivery with the overall system development plan.",
          "Lead system integration and root-cause analysis across FPGA, digital, analog, RF, power, and communication electronics.",
          "Work closely with real-time software, PC software, system architecture, optics, and experimental physics teams to translate system needs into reliable control electronics.",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "B.Sc. or M.Sc. in Electrical Engineering, Computer Engineering, or a related field.",
          "7+ years of hands-on FPGA development experience across complex multidisciplinary systems.",
          "At least 2 years of experience as an FPGA team leader or technical lead, including mentoring and reviewing the work of other engineers.",
          "Strong command of System Verilog, Verilog, or VHDL and the complete FPGA development flow.",
          "Proven experience with FPGA architecture, timing constraints and closure, clock-domain crossing, reset design, resource optimization, and third-party IP integration.",
          "Strong simulation, verification, and laboratory debugging skills using oscilloscopes, logic analyzers, and embedded debug tools.",
          "System-level thinking and the ability to convert multidisciplinary requirements into technical decisions and executable work plans.",
          "Strong leadership, communication, and organizational skills, combined with a hands-on working style.",
        ],
      },
    ],
  },
  {
    title: "Physicist, Experimental Group",
    company: "Quantum Source",
    location: "Nes Ziona",
    type: "full-time",
    tags: [],
    state: "open",
    applyEmail: "jobs@qs-labs.com",
    posted: "2026-11-19",
    legacyId: "f647358c-1a1a-4422-9011-0b716b972f7b",
    description: [
      "Quantum Source is a novel key player at the forefront of the world-wide effort towards large-scale quantum computation. Based on proprietary technology, Quantum Source is developing a unique photonic quantum computer that can support efficient quantum error correction. We are a young, dynamic, and extraordinarily multidisciplinary company that combines the fields of quantum physics, quantum optics, atom cooling, opto-mechanics, mechanical engineering, hardware, firmware, and software. We are seeking a highly skilled and motivated Physicist to join our experimental physics group. As an experimental Physicist, you will play a crucial role in our quantum computing research and development efforts. You will work on the design, implementation, and optimization of cold atom systems, as well as on quantum protocols that create logical quantum gates. This includes developing experimental setups, conducting high-precision measurements, and collaborating with cross-functional teams to integrate cold atom technologies into our quantum computing platforms.",
      {
        list: [
          "Design and develop experimental setups for cold atom trapping, cooling, and manipulation.",
          "Conduct high-precision measurements and experiments to characterize and optimize cold atom systems.",
          "Develop and implement quantum algorithms and protocols using cold atom systems.",
          "Collaborate with theorists, engineers, and other physicists to integrate cold atom technologies into quantum computing platforms.",
          "Analyze experimental data, identify trends, and propose solutions to improve system performance.",
          "Stay updated with the latest advancements in cold atoms physics and quantum computing.",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "Ph.D. in Physics, Quantum Optics, Atomic Physics, or a related field.",
          "Proficiency in designing and setting up complex experimental apparatus.",
          "Excellent problem-solving skills and the ability to conduct independent research.",
          "Strong analytical skills and experience with data analysis software (e.g., MATLAB, Python).",
          "Excellent communication skills and the ability to work effectively in a collaborative team environment.",
        ],
      },
    ],
  },
  {
    title: "Electro Optical Eng.",
    company: "Quantum Source",
    location: "Nes Ziona",
    type: "full-time",
    tags: [],
    state: "open",
    applyEmail: "jobs@qs-labs.com",
    posted: "2026-11-19",
    legacyId: "fd09100c-8d24-454f-8d18-63d36334e4fa",
    description: [
      "Quantum Source is making scalable, useful quantum computers a reality. We are a young, dynamic, and extraordinary multidisciplinary company that combines the skills of quantum physics, optics, mechanical engineering, hardware, firmware, and software. Quantum source is looking for an experienced Electro optic integration Engineer. We are looking for a skilled Electro-optics integration Engineer with hands-on experience in building and maintaining electro-optic setups. The ideal candidate will have a strong background in delicate assemblies and adhesions, coupled with a passion for new technologies. The electro-optic integration Engineer will play a critical role in the development and optimization of our quantum computing systems, contributing to the advancement of our research and development efforts.",
      {
        list: [
          "Assemble, align, and calibrate delicate optical components with precision and accuracy.",
          "Collaborate with the research and development team to design, build, and optimize electro-optic setups for quantum computing experiments.",
          "Troubleshoot and diagnose issues related to electro-optic systems, identifying and implementing solutions to ensure optimal performance.",
          "Maintain detailed documentation of experimental setups, procedures, and results, ensuring compliance with quality standards and best practices.",
          "Collaborate with cross-functional teams to integrate electro-optic components into larger quantum computing systems, ensuring seamless operation and performance.",
          "Stay current with advancements in quantum computing and electro-optic technologies, incorporating new techniques and methodologies to enhance our capabilities.",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "Mechanical / Electrical Practical Engineer",
          "Minimum of 5 years of hands-on experience in electro-optics.",
          "Proven track record of building and maintaining delicate assemblies, with a focus on precision and attention to details. Strong understanding of optical principles and techniques, including laser systems, optical components, and alignment procedures.",
          "Proficiency in using laboratory equipment such as lasers, optical detectors, and optical power meters.",
        ],
      },
    ],
  },
  {
    title: "Researcher to the Theory Group - Quantum Error Correction",
    company: "Quantum Source",
    location: "Nes Ziona",
    type: "full-time",
    tags: [],
    state: "open",
    applyEmail: "jobs@qs-labs.com",
    posted: "2026-11-19",
    legacyId: "c59519b8-3671-4a4d-b789-ee1ecc27af00",
    description: [
      "Quantum Source is developing a novel photonic quantum computing platform designed to enable scalable, fault-tolerant quantum computation. We are a multidisciplinary startup bringing together expertise in quantum physics, optics, mechanical engineering, hardware, firmware, and software. We are seeking a highly skilled and motivated Quantum Error Correction Scientist to join the Error Correction Team within our Theory Group. The Theory Group develops the theoretical foundations of our quantum computing platform, from modeling quantum hardware components to designing quantum error correction codes and fault-tolerant architectures. In this role, you will tackle challenging, open-ended problems at the forefront of quantum error correction.",
      "Develop fault-tolerant quantum computing architectures tailored to our hardware, including:",
      {
        list: [
          "Research into novel quantum error correction codes, fault-tolerant logical gates, and adaptive error-mitigation methods.",
          "Research and development of quantum error correction decoding algorithms.",
          "Optimization of fault-tolerant protocols and hardware resources.",
          "Develop advanced simulation tools and realistic, hardware-aware noise models to evaluate logical error rates, thresholds, and resource overheads.",
          "Translate QEC research findings into quantitative hardware requirements and architectural design decisions.",
          "Collaborate closely with experimental and theoretical physicists, engineers, and software developers to bridge theory and implementation.",
          "Foster effective collaboration and knowledge sharing across teams.",
          "Stay current with the rapidly advancing scientific literature and identify promising research directions.",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "Ph.D. in Physics, Mathematics, Computer Science, or a related field, with a strong publication record.",
          "Strong programming skills and experience implementing complex algorithms in Python, C++, or similar languages.",
          "Demonstrated ability to independently investigate complex, open-ended research problems.",
          "Experience in quantum error correction, quantum information, or quantum algorithms is a strong advantage.",
          "Experience with numerical simulations, optimization, or high-performance scientific computing is an advantage.",
          "Background in computer science fundamentals, including algorithms, data structures, complexity theory, or graph theory, is an advantage.",
          "Ability to learn quickly and master new research areas.",
          "Excellent communication skills and ability to collaborate effectively in a multidisciplinary environment.",
          "Comfortable working in a fast-paced startup, adapting to changing priorities and uncertainty, and translating research ideas into practical, actionable conclusions.",
        ],
      },
    ],
  },
  {
    title: "Researcher to the Theory Group - Quantum Optics",
    company: "Quantum Source",
    location: "Nes Ziona",
    type: "full-time",
    tags: [],
    state: "open",
    applyEmail: "jobs@qs-labs.com",
    posted: "2026-11-19",
    legacyId: "0499158c-cb34-41a6-af16-9822c011e354",
    description: [
      "Quantum Source is a novel key player at the forefront of the worldwide effort towards large-scale quantum computation. Based on proprietary technology, Quantum Source is developing a unique photonic quantum computer that can support efficient quantum error correction. We are a young, dynamic, and extraordinarily multidisciplinary company that combines the fields of quantum physics, optics, mechanical engineering, hardware, firmware, and software. We are seeking a highly skilled and motivated Researcher to join the Theory Group. The Theory Group, as its name indicates, is responsible for laying down the theoretical groundwork for our quantum computing platform. Its tasks range from developing theoretical models of quantum hardware components to designing quantum error correction codes and fault-tolerant architectures. As a Researcher in the Group, you will work on a variety of extremely challenging problems at the forefront of quantum computing.",
      {
        list: [
          "Research, design, and implement theoretical models in cavity QED, open quantum systems, pulse-level quantum control, atomic dynamics, and more.",
          "Build state-of-the-art simulation tools to model and analyse error mechanisms in quantum systems.",
          "Collaborate with experimental teams to validate theoretical predictions through simulations and experiments.",
          "Work closely with cross-functional teams, including experimental physicists, engineers, and software developers, to ensure seamless integration between theory and experimental efforts. Foster effective collaboration and knowledge sharing across teams.",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "Ph.D. in Theoretical Physics: Quantum Optics, Quantum information, Condensed Matter, or related field.",
          "Proven experience in implementing complex algorithms in Python, C++, or another programming language. Experience in numerical simulations of quantum systems – strong advantage.",
          "Steep learning curve, readiness to explore and master new areas.",
          "Excellent communication skills and the ability to collaborate effectively in a multidisciplinary team environment.",
          "Comfortable working in a fast-paced and dynamic startup environment, with a demonstrated ability to adapt to changing priorities and navigate uncertain situations",
        ],
      },
    ],
  },
  {
    title: "Quantum Theory and Simulation Scientist",
    company: "Qarakal",
    location: "Tel Aviv",
    type: "full-time",
    tags: ["hardware"],
    state: "closed",
    applyLink: "https://qarakal.ai/careers/quantum-theory-and-simulation-scientist/",
    applyEmail: "careers.7@qarakal.ai",
    posted: "2026-08-07",
    legacyId: "d348e1fb-4f96-431f-a8d8-9c9738d5e7ab",
    description: [
      "Qarakal Quantum is a full-stack quantum computing company developing cutting-edge quantum computing systems based on superconducting qubits, spanning both hardware and software innovations.",
      "Join our Quantum Theory and Simulation team to help model, design, and simulate superconducting quantum processors. Our focus is on advancing noisy intermediate-scale quantum (NISQ) computing and from there advancing to error handling and ultimately error correction, in close collaboration with our design and calibration teams.",
      { heading: "What You'll Do" },
      {
        list: [
          "Develop and advance theories of superconducting quantum circuits, focusing on novel qubit architectures and interactions.",
          "Construct quantum mechanical models to describe superconducting qubit systems.",
          "Perform numerical simulations to investigate qubit dynamics, gate operations, and readout mechanisms.",
          "Stay current with developments in quantum information science and identify opportunities to integrate them into our stack.",
        ],
      },
      "Work environment: On-site position.",
    ],
    requirements: [
      {
        list: [
          "MSc in Quantum Physics, Solid-State Physics, Condensed Matter Physics, or a related field (PhD preferred).",
          "At least three years of relevant work or research experience.",
          "Experience in the design and simulation of circuit QED and superconducting qubit devices is an advantage.",
          "Proficiency in Python or similar high-level programming languages (OOP).",
        ],
      },
    ],
  },
  {
    title: "Quantum Integration Engineer",
    company: "Qarakal",
    location: "Jerusalem",
    type: "full-time",
    tags: ["hardware"],
    state: "closed",
    applyLink: "https://qarakal.ai/careers/quantum-integration-engineer/",
    applyEmail: "careers.6@qarakal.ai",
    posted: "2026-08-07",
    legacyId: "7726d355-fe4c-4d7d-8f8f-3526e35100fe",
    description: [
      "Qarakal Quantum is a full-stack quantum computing company developing state-of-the-art systems based on superconducting qubits. We build quantum processing units (QPUs), design innovative circuits, and advance algorithms to solve complex computational tasks beyond the limits of classical computing.",
      "We are looking for a skilled Quantum Integration Engineer to join the measurement team. You will integrate the quantum computer's many components, from installation of the quantum chip in its box, to mounting and operation of the dilution refrigerator, to operation of the control infrastructure and electronics. You will monitor systems, pumps, and gauges, troubleshoot and maintain the Measurement Facility, schedule service and repairs, characterize inconsistencies, and develop packaging infrastructure for our superconducting devices.",
      { heading: "Responsibilities include, but are not limited to" },
      {
        list: [
          "Operate Israel's leading quantum computing measurement facility, including scheduling, cooldowns, warmups, routine servicing, and troubleshooting.",
          "Manage electrical, vacuum, cooling, and control infrastructure.",
          "Maintenance, repairs, service providers, and procurement.",
          "Develop packaging solutions.",
          "Develop novel monitoring systems.",
        ],
      },
      "Work environment: On-site position, with occasional visits to Tel Aviv.",
    ],
    requirements: [
      {
        list: [
          "MSc in Physics, EE, or related field.",
          "At least 5 years of hands-on experience in an experimental lab (cryogenic, vacuum, RF/microwave, and electronic systems).",
          "Organizational skills: management of maintenance schedules, laboratory inventory, technical documentation.",
          "Solid understanding of electrical engineering.",
          "Ability to work independently and support multidisciplinary engineering teams.",
          "Strong hands-on technical skills.",
        ],
      },
      "Nice to have:",
      {
        list: [
          "Understanding of quantum computing, superconductivity, or (preferably) both.",
          "Hands-on experience with dilution refrigerators, wire bonding, RF packaging, and quantum control systems.",
          "Living near Givat Ram (Jerusalem) or within convenient commuting distance.",
          "Familiarity with laboratory safety and cleanroom work.",
          "Availability for occasional after-hours support during cooldowns or equipment failures.",
          "Experience with PCB and/or mechanical design.",
        ],
      },
    ],
  },
  {
    title: "Quantum Algorithms Developer",
    company: "Qarakal",
    location: "Tel Aviv",
    type: "full-time",
    tags: ["software"],
    state: "closed",
    applyLink: "https://qarakal.ai/careers/quantum_algorithms_developer/",
    applyEmail: "careers.3@qarakal.ai",
    posted: "2026-08-07",
    legacyId: "191082ac-fd45-4f4c-a677-b17aedc631a8",
    description: [
      "At Qarakal Quantum, we're not just building quantum computers — we're reimagining what quantum computing can be from the ground up. Based on superconducting qubits, we create modular and scalable quantum systems engineered for real-world impact. Our co-design philosophy unites hardware, algorithms, and applications into one integrated effort.",
      { heading: "Role Overview" },
      "We are looking for a Quantum Algorithms Developer to join our Algorithms & Applications Team. This role goes beyond implementing known algorithms — you will help define how quantum algorithms are structured in a modular, hardware-native architecture, translating high-level algorithmic primitives into modular building blocks.",
      { heading: "Responsibilities" },
      {
        list: [
          "Research, design, and implement quantum algorithms driven by real-world application needs and aligned with hardware capabilities.",
          "Build simulation, benchmarking, and validation pipelines for algorithmic performance and quantum hardware compatibility.",
          "Collaborate with hardware and software teams to validate algorithms and quantum processors.",
          "Perform resource estimation and complexity analysis under realistic hardware constraints (noise, connectivity, timing, control bandwidth).",
          "Stay current with developments in quantum information science and identify opportunities to integrate them into our stack.",
        ],
      },
    ],
    requirements: [
      {
        list: [
          "MSc in Physics, Computer Science, Mathematics, or a related field (focus on quantum computing is a plus).",
          "Strong understanding of applied statistics, classical optimization, and graph theory.",
          "Proficiency in Python, MATLAB, C++, or equivalent OOP language.",
        ],
      },
      "Nice to have:",
      {
        list: [
          "PhD in Physics, Computer Science, or equivalent.",
          "Familiarity with quantum compilation, circuit optimization, or architecture-aware scheduling.",
          "Publications or demonstrated research contributions in quantum algorithms or quantum information.",
        ],
      },
    ],
  },
];
