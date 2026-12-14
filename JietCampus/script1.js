const mapWrapper = document.getElementById("mapWrapper");
const routeLine = document.getElementById("routeLine");

const startSelect = document.getElementById("start");
const endSelect = document.getElementById("end");

const startMarker = document.getElementById("startMarker");
const endMarker = document.getElementById("endMarker");

const routePlaceholder = document.getElementById("routePlaceholder");
const routeDetails = document.getElementById("routeDetails");

let zoomLevel = 1;
let currentDepartment = "academic";


/* =====================================================
   LOCATION DATABASE
===================================================== */

const locations = {

    /* ---------- ACADEMIC ---------- */

    "LT 1": { department: "academic", x: 275, y: 1125 },
    "LT 2": { department: "academic", x: 125, y: 1070 },
    "LT 3": { department: "academic", x: 115, y: 990 },
    "LT 4": { department: "academic", x: 70, y: 365 },
    "LT 5": { department: "academic", x: 75, y: 220 },
    "LT 6": { department: "academic", x: 125, y: 130 },
    "LT 7": { department: "academic", x: 220, y: 90 },
    "LT 8": { department: "academic", x: 285, y: 85 },

    "LT 15": { department: "academic", x: 1120, y: 990 },
    "LT 16": { department: "academic", x: 1150, y: 1060 },
    "LT 17": { department: "academic", x: 1170, y: 1110 },
    "LT 18": { department: "academic", x: 1015, y: 1115 },
    "LT 19": { department: "academic", x: 1175, y: 225 },
    "LT 20": { department: "academic", x: 1170, y: 170 },
    "LT 21": { department: "academic", x: 1110, y: 120 },
    "LT 22": { department: "academic", x: 1030, y: 90 },


    /* ---------- CSE / AIML ---------- */

    "Computer Lab": {
        department: "cse",
        x: 230,
        y: 450
    },

    "Computer Lab 2": {
        department: "cse",
        x: 230,
        y: 520
    },

    "Computer Lab 3": {
        department: "cse",
        x: 230,
        y: 585
    },

    "Computer Lab 4": {
        department: "cse",
        x: 230,
        y: 665
    },

    "IBM Lab": {
        department: "cse",
        x: 230,
        y: 825
    },


    /* ---------- ELECTRICAL ---------- */

    "EMI Lab": {
        department: "electrical",
        x: 1150,
        y: 755
    },

    "Electrical Lab": {
        department: "electrical",
        x: 1170,
        y: 555
    },

    "Power Electronics Lab": {
        department: "electrical",
        x: 1165,
        y: 625
    },

    "Power Electronics & Control Lab": {
        department: "electrical",
        x: 1160,
        y: 610
    },

    "Electronic Machine Lab": {
        department: "electrical",
        x: 1150,
        y: 850
    },

    "High Voltage Lab": {
        department: "electrical",
        x: 955,
        y: 105
    },


    /* ---------- ECE ---------- */

    "ECE Lab": {
        department: "ece",
        x: 285,
        y: 1120
    },

    "Electronic Lab": {
        department: "ece",
        x: 80,
        y: 900
    },


    /* ---------- LANGUAGE ---------- */

    "Language Lab": {
        department: "language",
        x: 1150,
        y: 430
    },

    "Language Lab 2": {
        department: "language",
        x: 1150,
        y: 490
    },


    /* ---------- ADMIN ---------- */

    "Campus Director": {
        department: "admin",
        x: 575,
        y: 1030
    },

    "Academic Director": {
        department: "admin",
        x: 485,
        y: 1030
    },

    "HOD Room": {
        department: "admin",
        x: 865,
        y: 1010
    },

    "Student Cell": {
        department: "admin",
        x: 735,
        y: 1020
    },

    "Board Room": {
        department: "admin",
        x: 490,
        y: 1130
    },


    /* ---------- OTHER ---------- */

    "Jet Conference Hall": {
        department: "other",
        x: 1150,
        y: 330
    },

    "Girls Common Room": {
        department: "other",
        x: 365,
        y: 105
    },

    "Project Lab": {
        department: "other",
        x: 950,
        y: 1120
    }

};


/* =====================================================
   CORRIDOR GRAPH
===================================================== */

const corridorNodes = {

    /* LEFT WING */

    L1: { x: 165, y: 1080 },
    L2: { x: 165, y: 850 },
    L3: { x: 165, y: 630 },
    L4: { x: 165, y: 400 },
    L5: { x: 165, y: 180 },


    /* TOP LEFT */

    TL: { x: 300, y: 155 },


    /* TOP CORRIDOR */

    T1: { x: 480, y: 155 },
    T2: { x: 650, y: 155 },
    T3: { x: 820, y: 155 },


    /* TOP RIGHT */

    TR: { x: 1000, y: 155 },


    /* RIGHT WING */

    R5: { x: 1080, y: 180 },
    R4: { x: 1080, y: 400 },
    R3: { x: 1080, y: 630 },
    R2: { x: 1080, y: 850 },
    R1: { x: 1080, y: 1080 },


    /* BOTTOM CORRIDOR */

    BL: { x: 400, y: 975 },
    BM: { x: 650, y: 975 },
    BR: { x: 900, y: 975 }

};


const corridorEdges = [

    ["L1", "L2"],
    ["L2", "L3"],
    ["L3", "L4"],
    ["L4", "L5"],
    ["L5", "TL"],

    ["TL", "T1"],
    ["T1", "T2"],
    ["T2", "T3"],
    ["T3", "TR"],

    ["TR", "R5"],
    ["R5", "R4"],
    ["R4", "R3"],
    ["R3", "R2"],
    ["R2", "R1"],

    ["L1", "BL"],
    ["BL", "BM"],
    ["BM", "BR"],
    ["BR", "R1"]

];


const ROOM_CONNECTIONS = 2;


/* =====================================================
   DISTANCE
===================================================== */

function dist(a, b) {

    return Math.hypot(
        a.x - b.x,
        a.y - b.y
    );

}


/* =====================================================
   BUILD GRAPH
===================================================== */

function buildBaseGraph() {

    const graph = {};

    Object.keys(corridorNodes).forEach(id => {

        graph[id] = {
            point: corridorNodes[id],
            edges: {}
        };

    });


    corridorEdges.forEach(([a, b]) => {

        const weight = dist(
            corridorNodes[a],
            corridorNodes[b]
        );

        graph[a].edges[b] = weight;
        graph[b].edges[a] = weight;

    });


    return graph;

}


/* =====================================================
   CONNECT ROOM TO CORRIDOR
===================================================== */

function attachRoom(graph, nodeId, point) {

    graph[nodeId] = {
        point: point,
        edges: {}
    };


    const ranked = Object.keys(corridorNodes)

        .map(id => ({
            id: id,
            d: dist(
                point,
                corridorNodes[id]
            )
        }))

        .sort((a, b) => a.d - b.d)

        .slice(0, ROOM_CONNECTIONS);


    ranked.forEach(({ id, d }) => {

        graph[nodeId].edges[id] = d;
        graph[id].edges[nodeId] = d;

    });

}


/* =====================================================
   DIJKSTRA SHORTEST PATH
===================================================== */

function shortestPath(graph, startId, endId) {

    const dists = {};
    const prev = {};
    const visited = new Set();


    Object.keys(graph).forEach(id => {

        dists[id] = Infinity;

    });


    dists[startId] = 0;


    while (true) {

        let current = null;
        let currentDist = Infinity;


        Object.keys(graph).forEach(id => {

            if (
                !visited.has(id) &&
                dists[id] < currentDist
            ) {

                current = id;
                currentDist = dists[id];

            }

        });


        if (current === null) {
            break;
        }


        if (current === endId) {
            break;
        }


        visited.add(current);


        Object.keys(graph[current].edges)
            .forEach(neighbor => {

                const alt =
                    dists[current] +
                    graph[current].edges[neighbor];


                if (alt < dists[neighbor]) {

                    dists[neighbor] = alt;
                    prev[neighbor] = current;

                }

            });

    }


    if (dists[endId] === Infinity) {
        return null;
    }


    const path = [];

    let step = endId;


    while (step !== undefined) {

        path.unshift(
            graph[step].point
        );

        step = prev[step];

    }


    return {
        points: path,
        distance: dists[endId]
    };

}


/* =====================================================
   FIND CAMPUS ROUTE
===================================================== */

function findCampusRoute(start, end) {

    const graph = buildBaseGraph();


    attachRoom(
        graph,
        "__start__",
        {
            x: start.x,
            y: start.y
        }
    );


    attachRoom(
        graph,
        "__end__",
        {
            x: end.x,
            y: end.y
        }
    );


    const result = shortestPath(
        graph,
        "__start__",
        "__end__"
    );


    if (!result) {

        return {

            points: [start, end],

            distance: dist(
                start,
                end
            )

        };

    }


    return result;

}


/* =====================================================
   DEPARTMENT SELECTION
===================================================== */

function selectDepartment(department, evt) {

    document
        .querySelectorAll(".department")
        .forEach(btn => {

            btn.classList.remove("active");

        });


    const target =
        (evt && evt.currentTarget) ||
        window.event?.currentTarget;


    if (target) {
        target.classList.add("active");
    }


    currentDepartment = department;

    loadLocations(department);

}


/* =====================================================
   LOAD LOCATIONS
===================================================== */

function loadLocations(
    department = "academic"
) {

    const previousStart =
        startSelect.value;

    const previousEnd =
        endSelect.value;


    startSelect.innerHTML =
        `<option value="">Select current location</option>`;


    endSelect.innerHTML =
        `<option value="">Select destination</option>`;


    /* FROM */

    Object.keys(locations).forEach(name => {

        if (
            locations[name].department ===
            department
        ) {

            startSelect.add(
                new Option(name, name)
            );

        }

    });


    /* TO */

    const grouped = {};


    Object.keys(locations).forEach(name => {

        const dep =
            locations[name].department;


        if (!grouped[dep]) {
            grouped[dep] = [];
        }


        grouped[dep].push(name);

    });


    Object.keys(grouped).forEach(dep => {

        const group =
            document.createElement("optgroup");


        group.label =
            departmentLabel(dep);


        grouped[dep].forEach(name => {

            group.appendChild(
                new Option(name, name)
            );

        });


        endSelect.appendChild(group);

    });


    /* RESTORE */

    if (
        locations[previousStart] &&
        locations[previousStart].department ===
        department
    ) {

        startSelect.value =
            previousStart;

    }


    if (locations[previousEnd]) {

        endSelect.value =
            previousEnd;

    }

}


/* =====================================================
   DEPARTMENT LABEL
===================================================== */

function departmentLabel(dep) {

    const labels = {

        academic: "Academic",

        cse: "CSE / AIML",

        electrical: "Electrical",

        ece: "ECE",

        language: "Language",

        admin: "Administration",

        other: "Other Facilities"

    };


    return labels[dep] || dep;

}


/* =====================================================
   INITIAL LOAD
===================================================== */

loadLocations(
    currentDepartment
);


/* =====================================================
   FIND ROUTE
===================================================== */

function findRoute() {

    const startName =
        startSelect.value;

    const endName =
        endSelect.value;


    if (!startName || !endName) {

        alert(
            "Please select both current location and destination."
        );

        return;

    }


    if (startName === endName) {

        alert(
            "Current location and destination cannot be same."
        );

        return;

    }


    const start =
        locations[startName];

    const end =
        locations[endName];


    const route =
        findCampusRoute(
            start,
            end
        );


    drawRoute(
        route.points,
        start,
        end
    );


    document.getElementById(
        "routeStart"
    ).textContent = startName;


    document.getElementById(
        "routeEnd"
    ).textContent = endName;


    const distanceMeters =
        calculateDistance(
            route.points
        );


    document.getElementById(
        "distance"
    ).textContent =
        distanceMeters + " m";


    const walkingTime =
        Math.max(
            1,
            Math.ceil(
                distanceMeters / 80
            )
        );


    document.getElementById(
        "walkingTime"
    ).textContent =
        walkingTime + " min";


    routePlaceholder.classList.add(
        "hidden"
    );


    routeDetails.classList.remove(
        "hidden"
    );

}


/* =====================================================
   DRAW ROUTE
===================================================== */

function drawRoute(
    path,
    start,
    end
) {

    routeLine.setAttribute(
        "points",
        buildSmoothPath(path)
    );


    routeLine.classList.remove(
        "animate-route"
    );


    void routeLine.getBoundingClientRect();


    routeLine.classList.add(
        "animate-route"
    );


    setMarker(
        startMarker,
        start.x,
        start.y
    );


    setMarker(
        endMarker,
        end.x,
        end.y
    );


    startMarker.style.display =
        "flex";

    endMarker.style.display =
        "flex";

}


/* =====================================================
   SMOOTH ROUTE
===================================================== */

function buildSmoothPath(path) {

    if (path.length <= 2) {

        return path
            .map(
                p => `${p.x},${p.y}`
            )
            .join(" ");

    }


    const out = [path[0]];

    const CORNER_CUT = 18;


    for (
        let i = 1;
        i < path.length - 1;
        i++
    ) {

        const prev =
            path[i - 1];

        const cur =
            path[i];

        const next =
            path[i + 1];


        out.push(
            interpolateToward(
                cur,
                prev,
                CORNER_CUT
            )
        );


        out.push(cur);


        out.push(
            interpolateToward(
                cur,
                next,
                CORNER_CUT
            )
        );

    }


    out.push(
        path[path.length - 1]
    );


    return out
        .map(
            p => `${p.x},${p.y}`
        )
        .join(" ");

}


/* =====================================================
   INTERPOLATION
===================================================== */

function interpolateToward(
    from,
    to,
    amount
) {

    const d =
        dist(from, to);


    if (d === 0) {
        return from;
    }


    const t =
        Math.min(amount, d) / d;


    return {

        x:
            from.x +
            (to.x - from.x) * t,

        y:
            from.y +
            (to.y - from.y) * t

    };

}


/* =====================================================
   MARKER POSITION
===================================================== */

function setMarker(
    marker,
    x,
    y
) {

    marker.style.left =
        (x / 1280 * 100) + "%";


    marker.style.top =
        (y / 1259 * 100) + "%";

}


/* =====================================================
   DISTANCE CALCULATION
===================================================== */

function calculateDistance(path) {

    let distance = 0;


    for (
        let i = 1;
        i < path.length;
        i++
    ) {

        distance += dist(
            path[i - 1],
            path[i]
        );

    }


    return Math.round(
        distance * 0.12
    );

}


/* =====================================================
   SWAP LOCATIONS
===================================================== */

function swapLocations() {

    const startName =
        startSelect.value;

    const endName =
        endSelect.value;


    if (
        endName &&
        locations[endName].department !==
        currentDepartment
    ) {

        const dep =
            locations[endName].department;


        currentDepartment =
            dep;


        document
            .querySelectorAll(".department")
            .forEach(btn => {

                btn.classList.toggle(
                    "active",
                    btn.dataset.dept === dep
                );

            });


        loadLocations(dep);

    }


    startSelect.value =
        endName;

    endSelect.value =
        startName;

}


/* =====================================================
   QUICK NAVIGATION
===================================================== */

function quickNavigate(
    destination
) {

    endSelect.value =
        destination;


    const allOptions =
        Array.from(
            startSelect.options
        )
        .filter(
            o => o.value
        );


    if (
        allOptions.length > 0 &&
        !startSelect.value
    ) {

        startSelect.value =
            allOptions[0].value;

    }


    findRoute();

}


/* =====================================================
   ZOOM
===================================================== */

function zoomIn() {

    zoomLevel =
        Math.min(
            2,
            zoomLevel + 0.15
        );


    mapWrapper.style.transform =
        `scale(${zoomLevel})`;

}


function zoomOut() {

    zoomLevel =
        Math.max(
            1,
            zoomLevel - 0.15
        );


    mapWrapper.style.transform =
        `scale(${zoomLevel})`;

}


function resetMap() {

    zoomLevel = 1;

    mapWrapper.style.transform =
        "scale(1)";

}


/* =====================================================
   START NAVIGATION
===================================================== */

function startNavigation() {

    alert(
        "Navigation started! Follow the highlighted route on the campus map."
    );

}