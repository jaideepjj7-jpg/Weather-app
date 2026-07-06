let search=document.querySelector("#search");
let citydiv=document.querySelector("#city");
let heading=document.querySelector("#heading");
let show_temp=document.querySelector("#temp");
let show_humi=document.querySelector("#humi");
let visi=document.querySelector("#visi");
let wind=document.querySelector("#wind");
let heading1=document.querySelector("#heading1");
let icon= document.querySelector("#weatherIcon");
let text = document.querySelector("#Text");
let weatherinfo= document.querySelector(".weather-info");
let pressure = document.querySelector("#pressure");
let feel = document.querySelector("#feelslike");
let moonr =document.querySelector("#moonrise");
let moons =document.querySelector("#moonset");
let sunr =document.querySelector("#sunrise");
let suns =document.querySelector("#sunset");
search.onclick=()=>{
    heading.innerText=citydiv.value;
    weather();
    citydiv.value="";
    weatherinfo.style.display="grid";
}
const access_key="e5cd9e17b9ae354c02a63c9c2bf8d718";
const url="https://api.weatherstack.com/current?&units=m";
const weather = async()=>{
    console.log("getting data...");
    let response=await fetch(url + "&access_key="+access_key +"&query="+heading.innerText);
    let data = await response.json();
    console.log(data);
    let temp = data.current.temperature;
    let humidity=data.current.humidity;
    let wind_speed=data.current.wind_speed;
    let visibility = data.current.visibility;
    let destrict =data.location.region;
    let locate =data.request.query;
    console.log(temp);
    suns.innerText="🌄 Sun set : "+data.current.astro.sunset;
    sunr.innerText="☀️ Sun rise : "+data.current.astro.sunrise;
    moons.innerText="🌑 Moon set : "+data.current.astro.moonset;
    moonr.innerText="🌕 Moon rise : "+data.current.astro.moonrise;
    feel.innerText="FEELS_LIKE : "+data.current.feelslike+"°C";
    pressure.innerText="🗜️ PRESSURE : "+data.current.pressure+"mb";
    heading1.innerText=locate+", "+destrict;
    icon.src=data.current.weather_icons[0];
    show_temp.innerText="🌡️ TEMPERATURE : "+temp +"°C";
    show_humi.innerText="🥵 HUMIDITY: "+humidity +"%";
    wind.innerText="💨 WIND_SPEED : "+wind_speed+"km/h";
    visi.innerText="🌫️ VISIBILITY: "+visibility+"km";
    
    text.innerText=data.current.weather_descriptions[0];
}