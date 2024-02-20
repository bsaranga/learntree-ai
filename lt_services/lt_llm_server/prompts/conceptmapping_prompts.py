from langchain.prompts.chat import HumanMessagePromptTemplate

initializingMessage = HumanMessagePromptTemplate.from_template("""Expand `{topic}` into 5 to 10 topics, entities, or sub-topics closely related to `{topic}` within the field of `{field}`. If the topic is a grouped concept, consider expanding it into more specific relevant sub-topics.

Examples:
- Topic: Momentum, Field: Physics
  Response: Mass, Velocity, Vectors, Newton's Second Law of Motion, Reference Frames, Force

- Topic: Newton's Laws of Motion, Field: Physics
  Response: Newton's First Law of Motion, Newton's Second Law of Motion, Newton's Third Law of Motion

- Topic: The Seven Deadly Sins, Field: Christianity
  Response: Pride, Greed, Wrath, Envy, Lust, Gluttony, Sloth

- Topic: The Periodic Table, Field: Chemistry
  Response: Alkali Metals, Alkaline Earth Metals, Transition Metals, Halogens, Noble Gases, Lanthanides, Actinides

- Topic: The Human Body, Field: Biology
  Response: Circulatory System, Respiratory System, Digestive System, Nervous System, Endocrine System, Immune System, Reproductive System

- Topic: Atomic Nucleus, Field: Physics
  Response: Protons, Neutrons, Isotopes, Nuclear Forces, Nuclear Reactions, Nuclear Decay, Nuclear Fission, Nuclear Fusion
""")

firstLevelMessage = HumanMessagePromptTemplate.from_template("""Expand `{topic}` into 5 to 10 topics, entities, or sub-topics that have a close conceptual relationship to `{firstAncestor}` and collectively belong to the field of `{field}`. If the topic is a grouped concept, consider expanding it into more specific relevant sub-topics.

Examples:
- Topic: Newton's Laws of Motion
  First Ancestor: - Motion
  Field: Physics
  Response: Newton's First Law of Motion, Newton's Second Law of Motion, Newton's Third Law of Motion

- Topic: The Seven Deadly Sins
  First Ancestor: - Sin
  Field: Christianity
  Response: Pride, Greed, Wrath, Envy, Lust, Gluttony, Sloth

- Topic: The Periodic Table
  First Ancestor: - Reactivity
  Field: Chemistry
  Response: Alkali Metals, Alkaline Earth Metals, Transition Metals, Halogens, Noble Gases, Lanthanides, Actinides

- Topic: Systems of the Human Body
  First Ancestor: - The Human Body
  Field: Biology
  Response: Circulatory System, Respiratory System, Digestive System, Nervous System, Endocrine System, Immune System, Reproductive System

- Topic: Atomic Nucleus
  First Ancestor: Atoms
  Field: Physics
  Response: Protons, Neutrons, Gluons, Isotopes, Atomic Forces

Ideally, the expanded topics/concepts should be less than 4 words and not phrases or sentences. Return nothing if brevity cannot be maintained.""")

subsequentMessage = HumanMessagePromptTemplate.from_template("""Expand `{topic}` into 5 to 10 topics, entities, or sub-topics that are conceptually related to the parent topic `{firstAncestor}`, but are also conceptually related to the following list of topics: `{topicHierarchy}`. The expanded items should strictly belong to the field of `{field}`.

Think of the list of topics/concepts above as interrelated. `{topic}` has a child relationship with `{firstAncestor}`, and `{firstAncestor}` is a child of the first element in the given list of topics/concepts, and the first element is a child of the second element, and so on.

Ideally, topics/concepts should be less than 4 words and not phrases or sentences. Return nothing if brevity cannot be maintained.

Furthermore, if the topic is a grouped concept, consider expanding it into more specific relevant sub-topics.

Examples:
- Topic: Cellular Respiration
  First Ancestor: Cells
  Topic Hierarchy: Biological Processes, Metabolism
  Field: Biology
  Response: Glycolysis, Krebs Cycle, Electron Transport Chain, ATP Synthesis, Anaerobic Respiration, Aerobic Respiration

- Topic: Supply and Demand
  First Ancestor: Economics
  Topic Hierarchy: Microeconomics, Market Forces
  Field: Economics
  Response: Price Elasticity, Equilibrium Price, Market Equilibrium, Consumer Surplus, Producer Surplus, Elasticity of Demand, Elasticity of Supply""")