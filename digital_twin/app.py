import streamlit as st
import folium
from streamlit_folium import st_folium
from searoute import searoute
import pandas as pd
import requests
import time
import numpy as np

# 1. Page Config
st.set_page_config(page_title="Open-Meteo Digital Twin", layout="wide")

# 2. Port Database
PORT_DB = {
    "Singapore": [103.8519, 1.2902],
    "Dubai": [55.03, 25.01],
    "Rotterdam": [4.44, 51.91],
    "Shanghai": [121.48, 31.23],
    "Mumbai": [72.95, 18.95],
    "New York": [-74.006, 40.7128]
}

if 'step' not in st.session_state: st.session_state.step = 0
if 'voyage_logs' not in st.session_state: st.session_state.voyage_logs = []

# 3. Sidebar: Mission Control
st.sidebar.header("🗺️ Voyage Configuration")
src = st.sidebar.selectbox("Source Port", list(PORT_DB.keys()), index=0)
dst = st.sidebar.selectbox("Destination Port", list(PORT_DB.keys()), index=1)
auto_pilot = st.sidebar.toggle("Engage Live Auto-Pilot", value=False)
refresh_speed = st.sidebar.slider("Step Delay (s)", 0.5, 5.0, 2.0)

if st.sidebar.button("Reset Voyage"):
    st.session_state.step = 0
    st.session_state.voyage_logs = []
    st.rerun()

# 4. Open-Meteo Marine API (No Key Required)
def fetch_meteo_marine(lat, lon):
    # Open-Meteo Marine API for wave height and wind
    url = f"https://marine-api.open-meteo.com/v1/marine?latitude={lat}&longitude={lon}&current=wave_height,wind_speed"
    try:
        r = requests.get(url).json()
        if "current" in r:
            return {
                "wave_h": r['current']['wave_height'], # Meters
                "wind_s": r['current']['wind_speed'],   # Km/h
                "status": "Live Data"
            }
    except:
        pass
    return {"wave_h": 1.2, "wind_s": 15.0, "status": "Default/Error"}

# 5. Route Logic
@st.cache_data
def get_route(s, d):
    data = searoute(PORT_DB[s], PORT_DB[d], units="nm")
    return [[p[1], p[0]] for p in data['geometry']['coordinates']]

path = get_route(src, dst)
current_pos = path[st.session_state.step]
env = fetch_meteo_marine(current_pos[0], current_pos[1])

# 6. UI Layout
st.title(f"🌍 Open-Meteo Digital Twin: {src} ➔ {dst}")
st.caption(f"Source: Open-Meteo Marine API | Current Position: {current_pos}")
st.divider()

col_map, col_info = st.columns([2, 1])

with col_map:
    # Marker color based on wave height
    ship_color = "green" if env['wave_h'] < 2.0 else "orange" if env['wave_h'] < 4.0 else "red"
    
    m = folium.Map(location=current_pos, zoom_start=5, tiles="CartoDB dark_matter")
    folium.PolyLine(path, color="cyan", weight=1, opacity=0.3).add_to(m)
    folium.Marker(location=current_pos, icon=folium.Icon(color=ship_color, icon="ship", prefix="fa")).add_to(m)
    
    st_folium(m, width=800, height=450, key=f"map_step_{st.session_state.step}")

with col_info:
    st.subheader("📡 Marine Telemetry")
    st.metric("Wave Height", f"{env['wave_h']:.2f} m", delta="Rough" if env['wave_h'] > 3 else "Calm")
    st.metric("Wind Speed", f"{env['wind_s']:.1f} km/h")
    
    # Engine Load Calculation (Physics-based)
    load = 50 + (env['wave_h'] * 10) + (env['wind_s'] * 0.2)
    st.metric("Calculated Engine Load", f"{min(100, load):.1f}%")
    
    st.divider()
    st.subheader("📋 Voyage Log")
    
    # Logging Logic
    log_entry = {
        "Time": time.strftime("%H:%M:%S"),
        "Position": f"{current_pos[0]:.2f}, {current_pos[1]:.2f}",
        "Waves": f"{env['wave_h']:.2f}m",
        "Load": f"{load:.1f}%"
    }
    
    if not st.session_state.voyage_logs or st.session_state.voyage_logs[-1]["Position"] != log_entry["Position"]:
        st.session_state.voyage_logs.append(log_entry)
        
    st.dataframe(pd.DataFrame(st.session_state.voyage_logs).iloc[::-1], use_container_width=True, hide_index=True)

# 7. Stress Analysis
st.divider()
st.subheader("Vessel Dynamic Response Chart")



chart_data = pd.DataFrame({
    "System": ["Main Engine Torque", "Hull Vibrations", "Propeller Slip", "Fuel Injector Stress"],
    "Impact": [load, env['wave_h'] * 20, env['wave_h'] * 15, 40 + (env['wind_s'] * 0.5)]
}).set_index("System")
st.bar_chart(chart_data)



# 8. Auto-Pilot Loop
if auto_pilot and st.session_state.step < len(path) - 1:
    time.sleep(refresh_speed)
    # Move in chunks of the path
    st.session_state.step = min(st.session_state.step + 3, len(path)-1)
    st.rerun()
elif st.session_state.step >= len(path) - 1:
    st.success("Arrival Confirmed!")