// =============================
// Smart Traffic AI Dashboard
// =============================

// Chart

const ctx = document.getElementById("trafficChart").getContext("2d");

const trafficChart = new Chart(ctx, {

    type: "bar",

    data: {

        labels: ["North", "South", "East", "West"],

        datasets: [{

            label: "Vehicle Count",

            data: [15,10,20,8],

            borderWidth:1

        }]

    },

    options:{

        responsive:true,

        plugins:{

            legend:{
                labels:{
                    color:"white"
                }
            }
        },

        scales:{

            y:{
                beginAtZero:true,
                ticks:{
                    color:"white"
                }
            },

            x:{
                ticks:{
                    color:"white"
                }
            }

        }

    }

});

// =========================
// Optimize Traffic
// =========================

function optimizeTraffic(){

    let north=parseInt(document.getElementById("north").value)||0;
    let south=parseInt(document.getElementById("south").value)||0;
    let east=parseInt(document.getElementById("east").value)||0;
    let west=parseInt(document.getElementById("west").value)||0;

    let total=north+south+east+west;

    document.getElementById("totalVehicle").innerHTML=total;

    let lanes=[north,south,east,west];

    let names=["North","South","East","West"];

    let max=Math.max(...lanes);

    let lane=names[lanes.indexOf(max)];

    let green=Math.max(10,Math.round(max*1.5));

    let wait=Math.round(total/4);

    document.getElementById("greenTime").innerHTML=green+" s";

    document.getElementById("waitingTime").innerHTML=wait+" s";

    document.getElementById("prediction").innerHTML=
    "🤖 AI recommends giving <b>"+lane+
    "</b> lane the green signal for <b>"+green+
    " seconds</b> because it currently has the highest traffic density.";

    trafficChart.data.datasets[0].data=[north,south,east,west];

    trafficChart.update();

    startSignal(green);

    // Optional Flask API
    /*
    fetch("/predict",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            north:north,
            south:south,
            east:east,
            west:west
        })

    })

    .then(response=>response.json())

    .then(data=>{

        console.log(data);

    });
    */

}

// =========================
// Signal Lights
// =========================

function clearLights(){

    document.getElementById("red").classList.remove("active");
    document.getElementById("yellow").classList.remove("active");
    document.getElementById("green").classList.remove("active");

}

function startSignal(seconds){

    clearLights();

    document.getElementById("green").classList.add("active");

    let count=seconds;

    document.getElementById("countdown").innerHTML=count;

    let timer=setInterval(function(){

        count--;

        document.getElementById("countdown").innerHTML=count;

        if(count<=3 && count>0){

            clearLights();

            document.getElementById("yellow").classList.add("active");

        }

        if(count<=0){

            clearInterval(timer);

            clearLights();

            document.getElementById("red").classList.add("active");

            document.getElementById("countdown").innerHTML="0";

        }

    },1000);

}

// =========================
// Emergency Mode
// =========================

function emergencyMode(){

    clearLights();

    document.getElementById("green").classList.add("active");

    document.getElementById("prediction").innerHTML=
    "🚑 Emergency vehicle detected. AI has immediately granted GREEN signal priority.";

    document.getElementById("greenTime").innerHTML="30 s";

    document.getElementById("countdown").innerHTML="30";

    startSignal(30);

}

// =========================
// Random Live Traffic Update
// =========================

setInterval(function(){

    let north=Math.floor(Math.random()*50)+5;

    let south=Math.floor(Math.random()*50)+5;

    let east=Math.floor(Math.random()*50)+5;

    let west=Math.floor(Math.random()*50)+5;

    document.getElementById("north").value=north;
    document.getElementById("south").value=south;
    document.getElementById("east").value=east;
    document.getElementById("west").value=west;

},15000);

// Initial signal

clearLights();

document.getElementById("red").classList.add("active");