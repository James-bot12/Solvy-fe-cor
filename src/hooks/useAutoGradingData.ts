
export const useSampleData = () => {
  const sampleAssignments: any[] = [];

  const recommendedData = [
    {
      id: 1,
      title: "High School Biology - Genetics and Evolution",
      grade: "High School 1st",
      subject: "Biology",
      description: "Core keywords and evaluation criteria related to genes, DNA, and chromosomes",
      keywords: ["Gene", "DNA", "Chromosome", "Nucleus", "Cell Membrane"]
    },
    {
      id: 2,
      title: "Middle School Mathematics - Functions and Graphs",
      grade: "Middle School 3rd",
      subject: "Mathematics",
      description: "Problem types and grading criteria related to linear and quadratic functions",
      keywords: ["Function", "Graph", "Slope", "Intercept", "Coordinate"]
    }
  ];

  const sampleQuestions = [
    {
      id: 1,
      title: "Biology Essay Assessment - Genetic Phenomena",
      subject: "Biology",
      grade: "High School 1st",
      description: "Essay question explaining the relationship between genes and DNA",
      author: "Teacher Kim"
    },
    {
      id: 2,
      title: "Mathematics Essay Assessment - Properties of Functions",
      subject: "Mathematics", 
      grade: "Middle School 3rd",
      description: "Problem about graphs and properties of linear functions",
      author: "Teacher Lee"
    }
  ];

  return {
    sampleAssignments,
    recommendedData,
    sampleQuestions
  };
};
