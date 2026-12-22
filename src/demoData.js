export const people = [
  ["Alex Morgan", "Product Designer at Forma", "#14645b"],
  ["Maya Chen", "Design Lead at Summit", "#91432a"],
  ["Omar Ali", "Engineering Manager at Orbit", "#42498b"],
  ["Nora Patel", "Founder at Fieldwork", "#793c6f"],
];

export const sample = {
  connections: [],
  posts: [
    {
      id: 1,
      author: 1,
      time: "24m",
      likes: 128,
      text: "We’re taking Design Week to the mountains! Join us in the Hunza Valley for three days of hands-on workshops, trail walks and conversations about designing for the outdoors.\n\nWhich workshop would you like to see on the schedule?",
      tag: "design",
      comments: [
        [2, "Offline maps! I’d love to learn how you test them on the trail."],
      ],
    },
    {
      id: 2,
      author: 2,
      time: "2h",
      likes: 46,
      text: "We cut our React dashboard’s load time in half by moving the chart library out of the initial bundle. The best part? We found the bottleneck by testing on a teammate’s old phone.",
      tag: "engineering",
      comments: [],
    },
    {
      id: 3,
      author: 3,
      time: "5h",
      likes: 83,
      text: "Our new interview format gives candidates ten minutes to walk us through a project that went sideways. We learn a lot more from the decisions they made than from a polished case study.",
      tag: "careers",
      comments: [[1, "I’d love to see more teams try this."]],
    },
  ],
};
