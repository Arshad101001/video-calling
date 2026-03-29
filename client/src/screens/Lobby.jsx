import React, { useEffect } from "react";
import { useCallback } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../Context/SocketProvider";

const LobbyScreen = () => {
    const [email, setEmail] = useState("");
    const [room, setRoom] = useState("");

    const socket = useSocket();
    // console.log(socket);
    const navigate = useNavigate();

    const handleSubmit = useCallback((e) => {
        e.preventDefault();
        socket.emit('room:join', { email, room })

    }, [email, room, socket]);

    const handleJoinRoom = useCallback((data) => {
        const {email, room} = data;
        // console.log(email, room);
        navigate(`/room/${room}`);
        
    }, [navigate]);
    useEffect(() => {
        socket.on("room:join", handleJoinRoom);

        return() => {
            socket.off("room:join", handleJoinRoom);
        }

    }, [handleJoinRoom, socket]);

    return (
        <div>
            <h1>Lobby</h1>
            <form action="" onSubmit={handleSubmit}>
                <label htmlFor="email">Email Id</label>
                <input
                    className="border"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    type="email"
                    name="email"
                    id="email"
                />

                <br />

                <label htmlFor="room">Room Id</label>
                <input
                    className="border"
                    value={room}
                    onChange={e => setRoom(e.target.value)}
                    type="text"
                    name="room"
                    id="room"
                />

                <br />

                <button type="submit">Join</button>
            </form>
        </div>
    )
}

export default LobbyScreen;