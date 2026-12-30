/* A small, source-backed search catalog for the research prototype. */
const VarsitySearch = (() => {
  const web = "https://www.varsity.com";
  const shop = "https://shop.varsity.com";
  const destination = (id, category, title, description, url) => ({ id, category, title, description, url });
  const catalog = {
    cheersport: destination("cheersport", "Competition", "CHEERSPORT Nationals", "Official event hub for the Atlanta championship, including schedules, venue and spectator information.", web + "/cs/cs-2/nationals/"),
    jamfest: destination("jamfest-2027", "Competition", "2027 JAMfest Cheer Super Nationals", "Event overview and Varsity TV information for the 2027 edition.", web + "/news/insider-info-2027-jamfest-cheer-super-nationals/"),
    jamfestResults: destination("jamfest-results-2026", "Results", "2026 JAMfest Cheer Super Nationals results", "Results for the 2026 edition. Confirm the season before using the results.", web + "/news/results-2026-jamfest-cheer-super-nationals-scores/"),
    jamfestReplay: destination("jamfest-replay-2026", "Varsity TV", "2026 JAMfest on Varsity TV", "Event hub for the 2026 edition. Check the available coverage and access options there.", "https://tv.varsity.com/events/14478939/information"),
    ucaRegional: destination("uca-regionals", "Competition", "UCA Regional Cheer Competitions", "Find a school cheer regional and check its event packet, dates and registration information.", web + "/uca/school/competitions/regionals/"),
    uda: destination("uda-school", "Competition", "UDA School Dance", "Find school dance events and regional registration information.", web + "/uda/school/"),
    ndtc: destination("ndtc-2027", "Competition", "2027 UDA National Dance Team Championship DII", "Event overview for the 2027 Division II championship.", web + "/news/insider-info-2027-uda-national-dance-team-championship-dii/"),
    ucaCamp: destination("uca-camps", "Camp", "UCA Cheer Camps", "Explore camp options and find the appropriate camp contact.", web + "/uca/school/camps/"),
    ucaLocations: destination("uca-locations", "Camp", "UCA Camp Locations", "Use the location directory to look for a camp and confirm the session details.", web + "/uca/school/camps/locations/"),
    ucaJunior: destination("uca-junior-high", "Camp", "UCA Junior High Camp", "A cheer camp format designed for junior high and middle school teams.", web + "/uca/school/camps/types/junior-high/"),
    ucaTypes: destination("uca-types", "Camp", "UCA Cheer Camp Types", "Compare overnight, day and other camp formats.", web + "/uca/school/camps/types/"),
    udaDay: destination("uda-day-camp", "Camp", "UDA Dance Day Camp", "A commuter camp option for dance teams. Confirm sessions and eligibility with Varsity.", web + "/uda/school/camps/types/day-camp/"),
    udaCustom: destination("uda-custom-camp", "Camp", "UDA Custom Camp", "Explore a dance camp option centered on a custom routine.", web + "/uda/school/camps/types/1-on-1-camp/"),
    schoolCheer: destination("school-cheer", "School uniforms", "Varsity Spirit Fashion Cheer Uniforms", "Explore school cheer styles, custom options, in-person sizing and how to get in touch with a Varsity rep.", web + "/school/spirit-fashion/vsfuniforms/"),
    schoolDance: destination("school-dance", "School uniforms", "Varsity Spirit Fashion Dance", "Explore dance uniforms and contact your local Varsity rep for help with design and ordering.", web + "/school/spirit-fashion/dance/"),
    schoolRep: destination("school-consult", "School uniforms", "Varsity Spirit Fashion Consult", "Talk with a Varsity apparel rep about your team’s options, sizing and ordering timeline.", web + "/school/spirit-fashion/consult-resources/"),
    allStar: destination("all-star-uniforms", "All Star uniforms", "Varsity All Star Fashion Uniforms", "Explore custom team uniforms and connect with an All Star Sales Specialist.", web + "/all-star/all-star-fashion/vasfuniforms/"),
    allStarDance: destination("all-star-dance", "All Star uniforms", "Varsity All Star Fashion Dance Collection", "Explore custom All Star dance looks and get help from a Sales Specialist.", web + "/all-star/all-star-fashion/vasf-dance-collection/"),
    allStarShop: destination("all-star-shop", "Varsity Shop", "All Star uniform pieces", "Browse retail pieces and see the separate path for custom uniforms.", shop + "/collections/all-star-uniforms"),
    c3: destination("c3-shoe", "Varsity Shop", "Varsity C3 White Cheer Shoes", "A white cheer shoe to compare. Check the product page for current sizes, price and stock.", shop + "/collections/white-cheer-shoes/products/varsity-c3-cheer-shoes"),
    cheerShoes: destination("cheer-shoes", "Varsity Shop", "Cheer Shoes", "Compare cheer shoes and check the size options for each style.", shop + "/collections/cheer-shoes"),
    youthCheer: destination("youth-cheer-shoes", "Varsity Shop", "Youth Cheer Shoes", "Browse youth styles and check the specific size on each product page.", shop + "/collections/youth-cheer-shoes"),
    strut: destination("strut-tan", "Varsity Shop", "Varsity Strut Tan Dance Shoes", "Tan jazz shoes. Check the product page for current sizes, price and stock.", shop + "/products/varsity-strut-tan-dance-shoes"),
    danceShoes: destination("dance-shoes", "Varsity Shop", "Dance Shoes", "Compare dance shoes, including jazz styles.", shop + "/collections/dance-shoes"),
    sizing: destination("shop-sizing", "Varsity Shop", "Varsity Shop Sizing", "Check the official sizing guides before choosing a size.", shop + "/pages/sizing-information"),
    shipping: destination("shop-shipping", "Varsity Shop", "Shipping and Handling", "Check processing and shipping guidance. Confirm an estimate on the live store when ordering.", shop + "/pages/shipping-and-handling"),
    returns: destination("shop-returns", "Varsity Shop", "Returns and Exchanges", "Check the conditions that apply to the item and how it was purchased.", shop + "/pages/returns-exchanges"),
    store: destination("varsity-shop", "Varsity Shop", "Varsity Shop", "Browse individual products available through Varsity’s online store.", shop + "/"),
    coach: destination("cheer-coach-resources", "Coach resources", "Cheer Coach Resources", "Explore team planning, coaches’ education and support for camps, competitions and apparel.", web + "/coachresource-cheer/"),
    danceCoach: destination("dance-coach-resources", "Coach resources", "Dance Coach Resources", "Explore education, camps, competitions and apparel for dance teams.", web + "/coach-resources-dance/"),
    contact: destination("contact", "Customer service", "Contact Varsity Spirit", "Find the appropriate contact for a team, event or order question.", web + "/contact/")
  };

  function analyze(raw, previous = {}) {
    const q = raw.toLowerCase().replace(/[’']/g, "").replace(/[-–—]/g, " ");
    const has = (pattern) => pattern.test(q);
    const event = has(/\bcheer\s*sport\b/) ? "cheersport"
      : has(/\bjam\s*fest\b/) ? "jamfest"
      : has(/\bndtc\b|national dance team championship/) ? "ndtc"
      : has(/\buda\b.*\bregional\b|\bregional\b.*\buda\b/) ? "uda"
      : has(/\buca\b.*\bregional\b|\bregional\b.*\buca\b/) ? "ucaRegional" : "";
    const sport = has(/\b(dance|dancer|jazz|pom)\b/) ? "dance"
      : has(/\b(cheer|cheerleading|cheersport|tumbl[a-z]*|stunt[a-z]*)\b/) ? "cheer"
      : has(/\buda\b/) ? "dance" : has(/\buca\b/) ? "cheer" : "";
    const program = has(/\ball\s*star\b|\bgym\b/) ? "all-star"
      : has(/\b(school|varsity team|junior varsity|middle school|high school)\b/) ? "school" : "";
    const flags = {
      logistics: has(/\b(ticket[a-z]*|admission|park[a-z]*|spectator[a-z]*|schedule[a-z]*|performance time|performance order|compete|venue|entrance|check\s*in|arrival|arrive|pass[a-z]*|doors)\b|what time/),
      results: has(/\b(result[a-z]*|score[a-z]*|plac(e|ed|ing|ement)|replay[a-z]*|video[a-z]*|stream[a-z]*|photo[a-z]*)\b|how did .+ do|watch (it|live|them)/),
      competition: has(/\b(competition[a-z]*|regional[a-z]*|national[a-z]*|championship[a-z]*|qualif[a-z]*|bid[a-z]*|division[a-z]*|compete)\b/),
      camp: has(/\b(camp[a-z]*|overnight|commuter|clinic[a-z]*)\b/),
      junior: has(/\b(middle school|junior high|new team|beginner[a-z]*|first year)\b/),
      day: has(/\b(day camp|commuter|no overnight|cant stay overnight|overnight is difficult|without staying overnight|close to home)\b/),
      uniform: has(/\b(uniform[a-z]*|roster|team outfit[a-z]*|skirt[a-z]*|custom apparel|fashion|practicewear|warm\s*up clothes)\b/),
      replacement: has(/\b(replace[a-z]*|lost|reorder[a-z]*|matching piece|one skirt|single skirt|same design)\b/),
      retail: has(/\b(shoe[a-z]*|footwear|bow[a-z]*|online store|shop|strut|vs20|c3|order status|tracking number)\b/),
      shipping: has(/\b(ship[a-z]*|deliver[a-z]*|arrive[a-z]*|in time|(by|before) (next|this|friday|saturday|sunday))\b/),
      fitting: has(/\b(siz(e|es|ing)|fit[a-z]*|youth size)\b/),
      returns: has(/\b(return[a-z]*|refund[a-z]*|exchange[a-z]*)\b|doesnt fit/),
      support: has(/\b(contact|help|customer service|coach resources|new program|start[a-z]* a program|email address|phone number)\b/),
      follow: has(/\b(it|they|them|that|those|there|what about|how about|same|instead|and)\b/)
    };

    const explicitTopics = [];
    if (flags.camp) explicitTopics.push("camp");
    if (flags.uniform) explicitTopics.push("uniform");
    if (flags.retail) explicitTopics.push("retail");
    if (event || ((flags.competition || flags.logistics || flags.results) && !explicitTopics.length)) explicitTopics.push("competition");
    const namesDifferentEvent = !event && has(/\b(one up|aloha|spirit of hope|worlds|the summit|nca nationals)\b/);
    const canContinue = Boolean(!namesDifferentEvent && previous.topics?.length && (
      flags.follow || flags.returns || flags.fitting || flags.logistics || flags.shipping || flags.results ||
      sport || program || has(/\b(under|cost|price|how much|june|weekend|available|stock)\b|^\d{4}$/)
    ));
    let topics = explicitTopics;
    if (canContinue && !event && !flags.competition && !flags.retail && !flags.uniform && !flags.camp) topics = previous.topics;
    if (!topics.length && (flags.returns || flags.shipping || flags.fitting)) topics = ["retail"];
    if (!topics.length && flags.support) topics = ["support"];

    const sharesTopic = !namesDifferentEvent && topics.some((topic) => previous.topics?.includes(topic));
    const yearMatch = q.match(/\b20\d{2}\b/);
    const eventYear = yearMatch?.[0] || (sharesTopic && (!event || event === previous.event) ? previous.year || "" : "");
    return {
      q, flags, topics,
      sport: sport || (sharesTopic ? previous.sport || "" : ""),
      program: program || (sharesTopic ? previous.program || "" : ""),
      event: event || (sharesTopic ? previous.event || "" : ""),
      year: eventYear
    };
  }

  function competition({ event, sport, year, flags }) {
    const { cheersport, jamfest, jamfestResults, jamfestReplay, ucaRegional, uda, ndtc } = catalog;
    if (event === "cheersport") {
      const lines = [];
      if (flags.logistics) lines.push("Check the event hub for the schedule and spectator details. For an individual team’s time, use the performance order for the correct edition.");
      if (flags.results) lines.push("Use the event hub’s results section to select the season you need.");
      return {
        summary: lines.join(" ") || "Start at the official CHEERSPORT Nationals hub for this Atlanta championship.",
        results: [cheersport]
      };
    }
    if (event === "jamfest") {
      if (year && !["2026", "2027"].includes(year)) {
        return { summary: "This prototype doesn’t have a verified JAMfest record for that year. Check Varsity TV for the edition you mean.", results: [destination("varsity-tv", "Varsity TV", "Varsity TV", "Look for the event and year you meant.", "https://tv.varsity.com/")] };
      }
      if (year === "2026") {
        return { summary: "Here are the results and Varsity TV hub for the 2026 JAMfest Cheer Super Nationals.", results: [jamfestResults, jamfestReplay] };
      }
      if (flags.results && !year) {
        return { summary: "Which year do you mean? These links cover different editions of JAMfest Cheer Super Nationals.", results: [jamfestResults, jamfestReplay, jamfest] };
      }
      return { summary: "Start with the overview for 2027 JAMfest Cheer Super Nationals. Check the linked event hub for that edition’s latest schedule, results and coverage.", results: [jamfest] };
    }
    if (event === "ndtc") {
      return { summary: "Which year and division are you looking for? This prototype includes the 2027 Division II overview.", results: [ndtc, uda] };
    }

    const directory = event === "uda" || sport === "dance" ? [uda] : event === "ucaRegional" || sport === "cheer" ? [ucaRegional] : [ucaRegional, uda];
    if (flags.logistics || flags.results) {
      return {
        summary: "Which competition and year do you mean? If you don’t know the event name, try the city, team type, or approximate date.",
        results: directory
      };
    }
    return {
      summary: "Use the event directory to narrow your options by location and division. Check the individual event’s rules, registration and any qualification information.",
      results: directory
    };
  }

  function camps({ sport, flags, q }) {
    const options = [];
    if (sport !== "dance") {
      if (flags.junior) options.push(catalog.ucaJunior);
      if (flags.day || !flags.junior) options.push(catalog.ucaTypes);
      options.push(/\b(near|nashville|june|july|travel|locations?)\b/.test(q) ? catalog.ucaLocations : catalog.ucaCamp);
    }
    if (sport !== "cheer") options.push(catalog.udaDay, catalog.udaCustom);
    const summary = flags.returns || /\b(miss|absent|conflict|leave early)\b/.test(q)
      ? "Which camp session and location is this for? Check with the camp contact to confirm what applies if your athlete needs to miss part of it."
      : "These camp options are starting points. Use the official camp pages to confirm the session, location, team level and registration status.";
    return { summary, results: options };
  }

  function uniforms({ sport, program, flags, q }) {
    const school = sport === "dance" ? catalog.schoolDance : catalog.schoolCheer;
    const allStar = sport === "dance" ? catalog.allStarDance : catalog.allStar;
    if (flags.replacement) {
      return {
        summary: "For an exact team-uniform match, ask your coach or apparel contact for the original style or team order information. The Shop has individual pieces, so confirm the match before ordering.",
        results: [...(program === "all-star" ? [allStar] : program === "school" ? [school, catalog.schoolRep] : [school, allStar]), catalog.allStarShop]
      };
    }
    const summary = program
      ? "Explore the team collection and use the official consultation link to confirm colors, sizing, pricing and timing for your order."
      : "Is this for a school team or an All Star program? The collections and team-order contacts depend on which one you need.";
    const results = program === "all-star" ? [allStar] : program === "school" ? [school, catalog.schoolRep] : [school, allStar, catalog.schoolRep];
    if (/\b(practicewear|practice wear)\b/.test(q) && program === "all-star") {
      results.push(destination("all-star-practice", "All Star apparel", "All Star Fashion Practicewear", "Explore customizable practicewear for All Star teams.", web + "/all-star/all-star-fashion/practicewear/"));
    }
    return { summary, results };
  }

  function retail({ sport, flags, q }) {
    const results = [];
    if (flags.returns) results.push(catalog.returns);
    if (flags.shipping) results.push(catalog.shipping);
    if (flags.fitting) results.push(catalog.sizing);
    const shoes = /\b(shoe[a-z]*|jazz|strut|vs20|c3|footwear)\b/.test(q);
    if (sport === "dance") results.push(catalog.strut, catalog.danceShoes);
    else if (sport === "cheer" || shoes) {
      if (/\b(white|c3)\b/.test(q)) results.push(catalog.c3);
      if (/\b(youth|kids|child)\b/.test(q)) results.push(catalog.youthCheer);
      results.push(catalog.cheerShoes);
    } else if (!results.length || flags.retail) results.push(catalog.store);
    const summary = flags.returns
      ? "Check the store’s Returns and Exchanges page for the conditions that apply to your item and purchase. The prototype can’t confirm whether an individual order qualifies."
      : flags.shipping
        ? "Check current stock, the product variant and shipping options in the Varsity Shop. This prototype can’t confirm an arrival date."
        : "Here are Varsity Shop pages to check. Use the product page to confirm the exact size, color, price and availability.";
    return { summary, results };
  }

  function search(raw, previous = {}) {
    const state = analyze(raw, previous);
    const responses = state.topics.map((topic) => {
      if (topic === "competition") return competition(state);
      if (topic === "camp") return camps(state);
      if (topic === "uniform") return uniforms(state);
      if (topic === "retail") return retail(state);
      return {
        summary: "Start with the Varsity resource that fits your role or use the contact page for help with a specific question.",
        results: [state.sport === "dance" ? catalog.danceCoach : catalog.coach, catalog.contact]
      };
    });
    const results = Array.from(new Map(responses.flatMap((response) => response.results).map((result) => [result.id, result])).values());
    return {
      summary: responses.map((response) => response.summary).join(" ") ||
        "I couldn’t find a match in this prototype. Try adding the event, camp, product or team type you’re looking for.",
      results: results.slice(0, 8),
      context: { topics: state.topics, event: state.event, sport: state.sport, program: state.program, year: state.year }
    };
  }

  return { search };
})();
