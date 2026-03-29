import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactPlayer from 'react-player';
import peer from "../service/peer";
import { useSocket } from "../Context/SocketProvider";

const RoomPage = () => {

    const socket = useSocket();

    const [remoteSocketId, setRemoteSocketId] = useState(null);
    const [myStream, setMyStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);


    const selfVideo = useRef(null);
    const remoteVideo = useRef(null);

    const handleUserJoined = useCallback(({ email, id }) => {
        console.log(`Email ${email} joined the room`);
        setRemoteSocketId(id);
    }, []);

    const handleIncomingCall = useCallback(async ({ from, offer }) => {

        setRemoteSocketId(from);

        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: true,
        });
        selfVideo.current.srcObject = stream;
        setMyStream(stream);

        console.log("incoming call", from, offer);

        const ans = await peer.getAnswer(offer);

        socket.emit('call:accepted', { to: from, ans });

    }, [socket]);

    const handleCallAccepted = useCallback(async ({ from, ans }) => {
        await peer.setLocalDescription(ans);
        console.log("Call Accepted");

        for (const track of myStream.getTracks()) {
            peer.peer.addTrack(track, myStream);
        }

    }, [myStream]);

    const handleNegoNeeded = useCallback(async () => {
        const offer = await peer.getOffer();
        socket.emit('peer:nego:needed', { offer, to: remoteSocketId });
    }, [remoteSocketId, socket]);

    useEffect(() => {
        peer.peer.addEventListener('negotiationneeded', handleNegoNeeded);

        return () => {
            peer.peer.removeEventListener('negotiationneeded', handleNegoNeeded);
        }
    }, [handleNegoNeeded]);

    const handleNegoNeedIncoming = useCallback(async ({ from, offer }) => {
        const ans = await peer.getAnswer(offer);
        socket.emit('peer:nego:done', { to: from, ans });
    }, [socket]);

    const handleNegoNeedFinal = useCallback(async ({ from, ans }) => {
        await peer.setLocalDescription(ans);
    }, []);

    useEffect(() => {
        peer.peer.addEventListener('track', async ev => {
            const remoteStream = ev.streams[0];
            remoteVideo.current.srcObject = remoteStream;
            setRemoteStream(remoteStream);
        });
    }, []);

    useEffect(() => {
        socket.on('user:joined', handleUserJoined);

        socket.on("incoming:call", handleIncomingCall);

        socket.on("call:accepted", handleCallAccepted);

        socket.on("peer:nego:needed", handleNegoNeedIncoming);

        socket.on("peer:nego:final", handleNegoNeedFinal);

        return () => {
            socket.off('user:joined', handleUserJoined);
            socket.off("incoming:call", handleIncomingCall);
            socket.off("call:accepted", handleCallAccepted);
            socket.off("peer:nego:needed", handleNegoNeedIncoming);
            socket.off("peer:nego:final", handleNegoNeedFinal);


        };

    }, [handleNegoNeedFinal, handleNegoNeedIncoming, handleCallAccepted, handleIncomingCall, handleUserJoined, socket])


    const handleCallUser = useCallback(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: true,
        });

        const offer = await peer.getOffer();

        socket.emit("user:call", { to: remoteSocketId, offer })
        setMyStream(stream);

        selfVideo.current.srcObject = stream;


    }, [remoteSocketId, socket]);

    return (
        <div>
            <h1>Room Page</h1>
            <h4>{remoteSocketId ? "Some user in room" : "No one in the room"}</h4>
            {remoteSocketId && <button onClick={handleCallUser}>Call</button>}
            {
                myStream && <h1>My Stream</h1>
            }
            <video ref={selfVideo} height="200px" width="200px" autoPlay playsInline />

            {
                remoteStream && <h1>Remote Stream</h1>
            }
            <video ref={remoteVideo} height="200px" width="200px" autoPlay playsInline />

        </div>
    );
};

export default RoomPage;