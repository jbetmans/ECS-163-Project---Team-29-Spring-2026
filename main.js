// AI DISCLAIMER: While the code is largely my own work, I used some AI assistance 
// to help with certain sections. I wrote the overall structure, data handling, and 
// visualization logic. I used AI to help brainstorm ideas for the body silhouette design 
// and hotspot shapes, for assistance with the transition logic, and for assistance in
// adding the detail panel. I refined all AI-generated code to make it fit into my project

// ── Body map + streamgraph visualization ─────────────────────────────────────

// Root SVG selection and canvas dimensions.
const svg = d3.select("svg");
const W = window.innerWidth;
const H = window.innerHeight;

// Color constants
const BG      = "#0f1923";
const PANEL   = "#1a2738";
const MUTED   = "#4a6080";
const TEXT    = "#c8d8f0";
const SUBTEXT = "#6a88a8";

// Styling for the whole page
d3.select("body").style("background", BG).style("margin", "0");
svg.style("background", BG);

// State: currently selected body region and selected detail label.
let activeRegion = null;
let selectedDetailLabel = null;

// Layout constants for the body map, legend, title, margins, and chart area.
const bodyMapW  = 200;
const bodyMapH  = 490;
const legendW   = 230;
const titleH    = 70;
const margin    = { top: titleH + 20, right: legendW + 20, bottom: 110, left: bodyMapW + 40 };
const chartW    = W - margin.left - margin.right;
const chartH    = H - margin.top - margin.bottom;

// Colors for the various gene clusters
const clusterColors = [
    "#4ecdc4", "#ffe66d", "#ff6b9d", "#c77dff",
    "#ff9f43", "#48dbfb", "#a8e063", "#f9ca24",
];

// Colors for the various body regions
const regionColors = {
    "Bladder":               "#48dbfb",
    "Brain & Nervous System":"#c77dff",
    "Endocrine & Immune":    "#ffe66d",
    "Heart & Vasculature":   "#ff6b9d",
    "Kidney":                "#4ecdc4",
    "Liver & Digestion":     "#ff9f43",
    "Lung":                  "#a8e063",
    "Muscle":                "#f9ca24",
    "Reproductive":          "#ff6b9d",
    "Skin & Adipose":        "#4ecdc4",
};

const bodyMapX = 10;
const bodyMapY = 10;

// Title
svg.append("text")
    .attr("x", margin.left + chartW / 2)
    .attr("y", 28)
    .attr("text-anchor", "middle")
    .attr("font-size", "20px")
    .attr("font-weight", "bold")
    .attr("font-family", "sans-serif")
    .attr("fill", TEXT)
    .text("Where Do Your Genes Come Alive?");

// Subtitle
svg.append("text")
    .attr("x", margin.left + chartW / 2)
    .attr("y", 50)
    .attr("text-anchor", "middle")
    .attr("font-size", "13px")
    .attr("font-family", "sans-serif")
    .attr("fill", SUBTEXT)
    .text("Gene group activity across human tissues · Click a body region to explore · Click label for details");

// Container for the body map on the left side.
const bodyG = svg.append("g")
    .attr("transform", "translate(" + bodyMapX + "," + bodyMapY + ")");

// Background panel for the body map.
bodyG.append("rect")
    .attr("width", bodyMapW)
    .attr("height", bodyMapH)
    .attr("rx", 8)
    .attr("fill", PANEL)
    .attr("stroke", MUTED)
    .attr("stroke-width", 0.5)
    .attr("opacity", 0.5);

// Title inside the body panel.
bodyG.append("text")
    .attr("x", bodyMapW / 2)
    .attr("y", 22)
    .attr("text-anchor", "middle")
    .attr("font-size", "11px")
    .attr("font-family", "sans-serif")
    .attr("fill", MUTED)
    .attr("letter-spacing", "1.5px")
    .text("SELECT REGION");

const figX = 10;
const figW = 180;
const cx   = figX + figW / 2;

// Drawing a simple human body using basic SVG shapes. Done with help from AI.
function drawBodySilhouette() {
    const s = bodyG.append("g").attr("class", "silhouette");

    s.append("ellipse")
        .attr("cx", cx).attr("cy", 68).attr("rx", 22).attr("ry", 26)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 1);

    s.append("rect")
        .attr("x", cx - 9).attr("y", 93).attr("width", 18).attr("height", 14)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.5);

    s.append("path")
        .attr("d", `M${cx-44},107 Q${cx-48},160 ${cx-38},240 L${cx+38},240 Q${cx+48},160 ${cx+44},107 Z`)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 1);

    s.append("path")
        .attr("d", `M${cx-44},112 Q${cx-72},150 ${cx-68},230 L${cx-56},232 Q${cx-58},155 ${cx-34},116 Z`)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);

    s.append("path")
        .attr("d", `M${cx+44},112 Q${cx+72},150 ${cx+68},230 L${cx+56},232 Q${cx+58},155 ${cx+34},116 Z`)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);

    s.append("path")
        .attr("d", `M${cx-38},240 Q${cx-42},270 ${cx-36},290 L${cx+36},290 Q${cx+42},270 ${cx+38},240 Z`)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);

    s.append("path")
        .attr("d", `M${cx-36},290 Q${cx-38},370 ${cx-34},460 L${cx-18},460 Q${cx-18},370 ${cx-16},290 Z`)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);

    s.append("path")
        .attr("d", `M${cx+16},290 Q${cx+18},370 ${cx+18},460 L${cx+34},460 Q${cx+38},370 ${cx+36},290 Z`)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);

    s.append("ellipse")
        .attr("cx", cx - 26).attr("cy", 464).attr("rx", 12).attr("ry", 7)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);

    s.append("ellipse")
        .attr("cx", cx + 26).attr("cy", 464).attr("rx", 12).attr("ry", 7)
        .attr("fill", "#1e3048").attr("stroke", MUTED).attr("stroke-width", 0.8);
}

drawBodySilhouette();

// The actual interactive parts of the body map, I'm called them "hotspots".
// Each hotspot is a region of the body map that can be clicked to filter the chart.
const hotspots = [
    {
        name: "Brain & Nervous System",
        shape: "ellipse",
        attrs: { cx: cx, cy: 68, rx: 22, ry: 26 },
    },
    {
        name: "Lung",
        shape: "path",
        attrs: { d: `M${cx-8},118 Q${cx-32},118 ${cx-34},160 Q${cx-30},185 ${cx-8},185 Z` },
        shape2: "path",
        attrs2: { d: `M${cx+8},118 Q${cx+32},118 ${cx+34},160 Q${cx+30},185 ${cx+8},185 Z` }
    },
    {
        name: "Heart & Vasculature",
        shape: "ellipse",
        attrs: { cx: cx - 6, cy: 148, rx: 14, ry: 16 },
    },
    {
        name: "Liver & Digestion",
        shape: "path",
        attrs: { d: `M${cx-8},188 Q${cx-34},188 ${cx-32},218 Q${cx-20},232 ${cx+20},228 Q${cx+30},215 ${cx+28},188 Z` },
    },
    {
        name: "Endocrine & Immune",
        shape: "ellipse",
        attrs: { cx: cx, cy: 98, rx: 9, ry: 5 },
        shape2: "ellipse",
        attrs2: { cx: cx - 28, cy: 215, rx: 9, ry: 13 }
    },
    {
        name: "Kidney",
        shape: "ellipse",
        attrs: { cx: cx - 24, cy: 222, rx: 10, ry: 14 },
        shape2: "ellipse",
        attrs2: { cx: cx + 24, cy: 222, rx: 10, ry: 14 }
    },
    {
        name: "Bladder",
        shape: "ellipse",
        attrs: { cx: cx, cy: 268, rx: 16, ry: 14 },
    },
    {
        name: "Reproductive",
        shape: "ellipse",
        attrs: { cx: cx, cy: 285, rx: 22, ry: 10 },
    },
    {
        name: "Muscle",
        shape: "path",
        attrs: { d: `M${cx-36},295 Q${cx-38},360 ${cx-34},420 L${cx-20},420 Q${cx-20},360 ${cx-18},295 Z` },
        shape2: "path",
        attrs2: { d: `M${cx+18},295 Q${cx+20},360 ${cx+20},420 L${cx+34},420 Q${cx+38},360 ${cx+36},295 Z` }
    },
    {
        name: "Skin & Adipose",
        shape: "path",
        attrs: { d: `M${cx-44},112 Q${cx-72},150 ${cx-68},230 L${cx-56},232 Q${cx-58},155 ${cx-34},116 Z` },
        shape2: "path",
        attrs2: { d: `M${cx+44},112 Q${cx+72},150 ${cx+68},230 L${cx+56},232 Q${cx+58},155 ${cx+34},116 Z` }
    },
];

const hotspotGroups = [];

hotspots.forEach(function(hs) {
    const color = regionColors[hs.name];
    const g = bodyG.append("g")
        .attr("class", "hotspot")
        .style("cursor", "pointer");

    // Append a shape for a hotspot. Some hotspots have multiple shapes if appropriate.
    function applyShape(shape, attrs) {
        const el = g.append(shape);
        Object.entries(attrs).forEach(([k, v]) => el.attr(k, v));
        el.attr("fill", color)
          .attr("fill-opacity", 0.18)
          .attr("stroke", color)
          .attr("stroke-width", 1.2)
          .attr("stroke-opacity", 0.5);
        return el;
    }

    applyShape(hs.shape, hs.attrs);
    if (hs.shape2) applyShape(hs.shape2, hs.attrs2);

    hotspotGroups.push({ name: hs.name, g, color });

// Tooltip label that appears when hovering over a body region hotspot.
const bodyLabel = d3.select("body")
    .append("div")
    .style("position", "fixed")
    .style("pointer-events", "none")
    .style("background", "rgba(15,25,35,0.92)")
    .style("border", "1px solid #2a3f5f")
    .style("border-radius", "4px")
    .style("padding", "5px 10px")
    .style("font-size", "12px")
    .style("font-family", "sans-serif")
    .style("color", TEXT)
    .style("white-space", "nowrap")
    .style("opacity", 0);

    // Hover interactions for each hotspot, which highlight the shape and display a tooltip with the region name.
    g.on("mouseover", function() {
        if (activeRegion !== hs.name) {
            g.selectAll("*")
                .attr("fill-opacity", 0.35)
                .attr("stroke-opacity", 1);
        }
        bodyLabel
            .text(hs.name)
            .style("left", (d3.event.clientX + 14) + "px")
            .style("top",  (d3.event.clientY - 10) + "px")
            .style("opacity", 1);
    })
    .on("mousemove", function() {
        bodyLabel
            .style("left", (d3.event.clientX + 14) + "px")
            .style("top",  (d3.event.clientY - 10) + "px");
    })
    .on("mouseout", function() {
        if (activeRegion !== hs.name) {
            g.selectAll("*")
                .attr("fill-opacity", 0.18)
                .attr("stroke-opacity", 0.5);
        }
        bodyLabel.style("opacity", 0);
    });
});

// Update hotspot styling based on which body region is selected.
function updateHotspots() {
    hotspotGroups.forEach(function(hs) {
        const isActive = activeRegion === hs.name;
        const isNone   = activeRegion === null;
        hs.g.selectAll("*")
            .transition().duration(200)
            .attr("fill-opacity",   isActive ? 0.55 : (isNone ? 0.18 : 0.08))
            .attr("stroke-opacity", isActive ? 1    : (isNone ? 0.5  : 0.2));
    });
}

// Load the data file and building the main streamgraph.
// Generally uses a streamgraph. However, certain body regions only have one tissue type in
// the dataset, so it uses a stacked bar chart in those cases instead.
d3.json("gtex_processed.json").then(function(data) {

    // Main chart group
    const chartG = svg.append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    // Group for x-axis labels and y-axis labels.
    const xAxisG = chartG.append("g")
        .attr("transform", "translate(0," + chartH + ")");
    const yAxisG = chartG.append("g");

    // Group for vertical tick lines in the streamgraph view.
    const tickLinesG = chartG.append("g")
        .attr("class", "tick-lines");

    // Y-axis label for the bar chart view, hidden when showing the streamgraph.
    const yLabel = svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -(margin.top + chartH / 2))
        .attr("y", margin.left - 10)
        .attr("text-anchor", "middle")
        .attr("font-size", "12px")
        .attr("font-family", "sans-serif")
        .attr("fill", SUBTEXT)
        .attr("opacity", 0)

    const streamG = chartG.append("g").attr("class", "stream-layer");
    const barG    = chartG.append("g").attr("class", "bar-layer");

    // Scales for the chart. Using a point scale for the streamgraph x-axis and a band scale for bar chart x-axis.
    const xScalePoint = d3.scalePoint().range([0, chartW]).padding(0.4);
    const xScaleBand  = d3.scaleBand().range([0, chartW]).padding(0.25);
    const yScale      = d3.scaleLinear().range([chartH, 0]);

    // Get the cluster ids to build the stacked chart layers.
    const clusterIds = data.clusters.map(function(c) { return c.id; });

    // Stack generator for streamgraph.
    const stackStream = d3.stack()
        .keys(clusterIds)
        .offset(d3.stackOffsetWiggle);

    // Stack generator for stacked bars, no wiggle.
    const stackBar = d3.stack()
        .keys(clusterIds)
        .offset(d3.stackOffsetNone);

    // Area generator for the streamgraph paths.
    const area = d3.area()
        .x(function(d) { return xScalePoint(d.data.label); })
        .y0(function(d) { return yScale(d[0]); })
        .y1(function(d) { return yScale(d[1]); })
        .curve(d3.curveCatmullRom);

    // Detail panel
    // A separate panel below the chart showing percentage details for the selected tissue.
    const detailPanel = d3.select("body")
        .append("div")
        .style("display", "none")
        .style("max-width", "900px")
        .style("margin", "20px auto 40px auto")
        .style("font-family", "sans-serif")
        .style("color", TEXT);

    // Show the detail panel for a given tissue or region, given the cluster values for that item.
    function showDetail(label, clusterValues, subtitle) {
        // Sort clusters by value so the largest cluster displays first.
        var sorted = clusterValues.slice().sort(function(a, b) {
            return b.value - a.value;
        });
        // Compute the total of all cluster values to convert into percentages.
        var total  = clusterValues.reduce(function(sum, c) { return sum + c.value; }, 0);
        // Determine the largest cluster share so bars scale relative to the top one.
        var maxPct = total > 0 ? (sorted[0].value / total * 100) : 0;
        var top3   = sorted.slice(0, 3);

        detailPanel.style("display", "block");
        detailPanel.selectAll("*").remove();

        // Header with label and subtitle.
        detailPanel.append("div")
            .style("border-top", "1px solid " + MUTED)
            .style("margin-bottom", "24px");

        // Main label for the detail panel, tissue or region name.
        detailPanel.append("div")
            .style("font-size", "18px")
            .style("font-weight", "bold")
            .style("color", TEXT)
            .style("margin-bottom", "4px")
            .text(label);

        // Subtitle with description for the detail panel.
        detailPanel.append("div")
            .style("font-size", "12px")
            .style("color", SUBTEXT)
            .style("margin-bottom", "24px")
            .text(subtitle);

        sorted.forEach(function(c) {
            // Look up cluster metadata for names, colors, and top genes.
            var clusterInfo = data.clusters.find(function(cl) { return cl.id === c.clusterId; });
            var color = clusterColors[c.clusterId];
            // pct is the share of this cluster in the selected region/tissue.
            var pct   = total > 0 ? (c.value / total * 100) : 0;
            // width is relative to the largest cluster so the biggest bar fills the track.
            var width = maxPct > 0 ? (pct / maxPct * 100) : 0;

            var row = detailPanel.append("div")
                .style("display", "flex")
                .style("align-items", "center")
                .style("margin-bottom", "8px")
                .style("gap", "10px");

            row.append("div")
                .style("width", "220px")
                .style("font-size", "12px")
                .style("text-align", "right")
                .style("flex-shrink", "0")
                .style("color", TEXT)
                .text(clusterInfo.name);

            var track = row.append("div")
                .style("flex", "1")
                .style("background", PANEL)
                .style("border-radius", "3px")
                .style("height", "18px");

            track.append("div")
                .style("height", "100%")
                .style("border-radius", "3px")
                .style("background", color)
                .style("width", "0%")
                .transition().duration(400).ease(d3.easeCubicOut)
                .style("width", width + "%");

            row.append("div")
                .style("font-size", "11px")
                .style("color", SUBTEXT)
                .style("flex-shrink", "0")
                .style("width", "40px")
                .text(pct.toFixed(1) + "%");
        });

        var cardsRow = detailPanel.append("div")
            .style("margin-top", "24px")
            .style("display", "flex")
            .style("gap", "16px")
            .style("flex-wrap", "wrap")
            .style("padding-bottom", "40px");

        top3.forEach(function(c) {
            var clusterInfo = data.clusters.find(function(cl) { return cl.id === c.clusterId; });
            var color = clusterColors[c.clusterId];

            var card = cardsRow.append("div")
                .style("background", PANEL)
                .style("border-radius", "6px")
                .style("padding", "14px 18px")
                .style("flex", "1")
                .style("min-width", "180px")
                .style("border-left", "3px solid " + color);

            card.append("div")
                .style("font-size", "11px")
                .style("font-weight", "bold")
                .style("color", color)
                .style("margin-bottom", "2px")
                .text(clusterInfo.name);

            card.append("div")
                .style("font-size", "11px")
                .style("color", MUTED)
                .style("margin-bottom", "10px")
                .text(clusterInfo.geneCount.toLocaleString() + " genes");

            card.append("div")
                .style("font-size", "11px")
                .style("color", SUBTEXT)
                .style("line-height", "1.8")
                .html(clusterInfo.topGenes.slice(0, 6).join("<br>"));
        });

        detailPanel.node().scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // Look up a tissue row and show a detail panel for it.
    function showTissueDetail(tissueLabel) {
        var tissueData = data.tissueData.find(function(t) {
            return formatTissue(t.tissue) === tissueLabel;
        });
        if (!tissueData) return;
        showDetail(
            tissueLabel,
            tissueData.clusters,
            "Gene group activity share · percent of total regional activity"
        );
    }

    // Look up a region row and show a detail panel for it.
    function showRegionDetail(regionLabel) {
        var regionData = data.regionData.find(function(r) {
            return r.region === regionLabel;
        });
        if (!regionData) return;
        showDetail(
            regionLabel,
            regionData.clusters,
            "Gene group activity share · percent of total regional activity"
        );
    }

    // Functions for highlighting individual cluster bands when needed.
    // These are currently defined but not used elsewhere in the code.

    // Rebuild the chart whenever the selected body region changes.
    function updateChart() {
        var rows;
        if (activeRegion === null) {
            // Region overview: one row per region label.
            rows = data.regionData.map(function(r) {
                var obj = { label: r.region };
                r.clusters.forEach(function(c) { obj[c.clusterId] = c.value; });
                return obj;
            });
        } else {
            // Region detail: one row per tissue label inside the selected region.
            rows = data.tissueData
                .filter(function(t) { return t.region === activeRegion; })
                .map(function(t) {
                    var obj = { label: formatTissue(t.tissue) };
                    t.clusters.forEach(function(c) { obj[c.clusterId] = c.value; });
                    return obj;
                });
        }

        // Use a streamgraph if there are two or more x-axis values, otherwise use a bar chart.
        var useStream = rows.length >= 2;

        // Transition parameters for the fade-out
        streamG.transition().duration(250).attr("opacity", 0);
        barG.transition().duration(250).attr("opacity", 0);
        xAxisG.transition().duration(250).attr("opacity", 0);
        selectedDetailLabel = null;
        detailPanel.style("display", "none");

        // Clear the existing chart elements, then draw the new chart after a short delay to do a fade-out transition
        setTimeout(function() {
            streamG.selectAll("*").remove();
            barG.selectAll("*").remove();
            yAxisG.selectAll("*").remove();
            tickLinesG.selectAll("*").remove();
            streamG.attr("opacity", 0);
            barG.attr("opacity", 0);
            xAxisG.attr("opacity", 0);

            if (useStream) {
                yLabel.attr("opacity", 0);
                drawStream(rows);
            } else {
                yLabel.transition().duration(300).attr("opacity", 1);
                drawBars(rows);
            }

            streamG.transition().duration(350).ease(d3.easeCubicOut).attr("opacity", 1);
            barG.transition().duration(350).ease(d3.easeCubicOut).attr("opacity", 1);
            xAxisG.transition().duration(350).ease(d3.easeCubicOut).attr("opacity", 1);

        }, 270);
    }

    // Render a streamgraph when there are two or more x-axis values.
    function drawStream(rows) {
        var series = stackStream(rows);
        xScalePoint.domain(rows.map(function(r) { return r.label; }));

        // Compute y-axis range from stacked values.
        var yMin = d3.min(series, function(layer) {
            return d3.min(layer, function(d) { return d[0]; });
        });
        var yMax = d3.max(series, function(layer) {
            return d3.max(layer, function(d) { return d[1]; });
        });
        yScale.domain([yMin, yMax]);

        // Each row in the streamgraph gets a vertical tick line to help visually separate the tissues
        rows.forEach(function(r) {
            tickLinesG.append("line")
                .attr("x1", xScalePoint(r.label))
                .attr("x2", xScalePoint(r.label))
                .attr("y1", 0)
                .attr("y2", chartH)
                .attr("stroke", "#ffffff")
                .attr("stroke-width", 0.8)
                .attr("stroke-dasharray", "3,4")
                .attr("opacity", 0.6);
        });

        // Making the x-axis labels into buttons that show the detail panel for each tissue when clicked.
        xAxisG.call(d3.axisBottom(xScalePoint).tickSize(0))
            .call(function(g) { g.select(".domain").attr("stroke", MUTED); })
            .selectAll("text")
            .attr("fill", function(d) { return d === selectedDetailLabel ? TEXT : SUBTEXT; })
            .attr("font-size", "11px")
            .attr("dy", "1.1em")
            .attr("transform", rows.length > 6 ? "rotate(-35)" : "rotate(0)")
            .style("text-anchor", rows.length > 6 ? "end" : "middle")
            .style("cursor", "pointer")
            .on("mouseover", function() {
                d3.select(this)
                    .transition().duration(120)
                    .attr("fill", TEXT);
            })
            .on("mouseout", function(d) {
                d3.select(this)
                    .transition().duration(120)
                    .attr("fill", d === selectedDetailLabel ? TEXT : SUBTEXT);
            })
            .on("click", function(d) {
                selectedDetailLabel = d;
                xAxisG.selectAll("text").attr("fill", function(label) {
                    return label === selectedDetailLabel ? TEXT : SUBTEXT;
                });
                if (activeRegion === null) {
                    showRegionDetail(d);
                } else {
                    showTissueDetail(d);
                }
            });

        // Append a path for each cluster layer in the streamgraph
        streamG.selectAll("path.stream-band")
            .data(series, function(d) { return d.key; })
            .enter()
            .append("path")
            .attr("class", "stream-band")
            .attr("fill", function(d) { return clusterColors[+d.key]; })
            .attr("fill-opacity", 0.8)
            .attr("stroke", BG)
            .attr("stroke-width", 0.8)
            .attr("d", area);
    }

    // Make a stacked bar chart when there is only one tissue for the selected body region.
    function drawBars(rows) {
        var series = stackBar(rows);
        xScaleBand.domain(rows.map(function(r) { return r.label; }));

        // Set the y-axis from 0 to slightly above the highest stacked total.
        var yMax = d3.max(series[series.length - 1], function(d) { return d[1]; });
        yScale.domain([0, yMax * 1.05]);

        // Making the x-axis labels into buttons that show the detail panel for each tissue when clicked.
        xAxisG.call(d3.axisBottom(xScaleBand).tickSize(0))
            .call(function(g) { g.select(".domain").attr("stroke", MUTED); })
            .selectAll("text")
            .attr("fill", function(d) { return d === selectedDetailLabel ? TEXT : SUBTEXT; })
            .attr("font-size", "11px")
            .attr("dy", "1.1em")
            .style("cursor", "pointer")
            .on("mouseover", function() {
                d3.select(this)
                    .transition().duration(120)
                    .attr("fill", TEXT);
            })
            .on("mouseout", function(d) {
                d3.select(this)
                    .transition().duration(120)
                    .attr("fill", d === selectedDetailLabel ? TEXT : SUBTEXT);
            })
            .on("click", function(d) {
                selectedDetailLabel = d;
                xAxisG.selectAll("text").attr("fill", function(label) {
                    return label === selectedDetailLabel ? TEXT : SUBTEXT;
                });
                showTissueDetail(d);
            });

        yAxisG.call(d3.axisLeft(yScale).ticks(6).tickSize(-chartW))
            .call(function(g) {
                g.select(".domain").remove();
                g.selectAll(".tick line").attr("stroke", "#2a3f5f");
                g.selectAll(".tick text").attr("fill", SUBTEXT).attr("font-size", "11px");
            });

        var layers = barG.selectAll("g.bar-layer-g")
            .data(series, function(d) { return d.key; })
            .enter()
            .append("g")
            .attr("class", "bar-layer-g")
            .attr("fill", function(d) { return clusterColors[+d.key]; });
        
        // For each cluster layer, append rects for each bar segment.
        layers.selectAll("rect")
            .data(function(d) { return d; })
            .enter()
            .append("rect")
            .attr("x", function(d) { return xScaleBand(d.data.label); })
            .attr("width", xScaleBand.bandwidth())
            .attr("y", function(d) { return yScale(d[1]); })
            .attr("height", function(d) { return yScale(d[0]) - yScale(d[1]); });
    }

    const legendX = margin.left + chartW + 10;
    const legendY = margin.top;
    const rowH    = 24;

    // Legend title and color swatches for each cluster.
    svg.append("text")
        .attr("x", legendX)
        .attr("y", legendY - 10)
        .attr("font-size", "12px")
        .attr("font-family", "sans-serif")
        .attr("fill", MUTED)
        .text("GENE GROUPS");

    // Build a legend on the right side showing the color for each cluster and the cluster name.
    // The legend is built in reverse order to match the stacking order of the streamgraph layers.
    data.clusters.slice().reverse().forEach(function(c, i) {
        const originalIndex = data.clusters.indexOf(c);

        svg.append("rect")
            .attr("x", legendX)
            .attr("y", legendY + i * rowH)
            .attr("width", 12)
            .attr("height", 12)
            .attr("rx", 2)
            .attr("fill", clusterColors[originalIndex]);

        svg.append("text")
            .attr("x", legendX + 18)
            .attr("y", legendY + i * rowH + 11)
            .attr("font-size", "12px")
            .attr("font-family", "sans-serif")
            .attr("fill", TEXT)
            .text(c.name);
    });

    hotspotGroups.forEach(function(hs) {
        hs.g.on("click", function() {
            if (activeRegion === hs.name) {
                activeRegion = null;
            } else {
                activeRegion = hs.name;
            }
            updateHotspots();
            updateChart();
        });
    });

    // Render the initial chart and hotspot styling.
    updateHotspots();
    updateChart();

});

// Convert raw tissue IDs with underscores into human-readable labels.
function formatTissue(raw) {
    return raw.replace(/_/g, " ");
}