const site = "https://hsmath.reading-advantage.com";

const worker = {
  fetch(request, env) {
    if (new URL(request.url).origin !== site) return new Response("Unknown site", { status: 404 });
    return env.MATH.fetch(request);
  },
};

export default worker;
