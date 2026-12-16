import { createSlice } from "@reduxjs/toolkit";

const prodSlice = createSlice({
    name: "prod",
    initialState: {
        link: "http://localhost:5001"
    }
});

export default prodSlice.reducer;