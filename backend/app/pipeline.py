import cv2
from ultralytics import YOLO
from .risk import NearMissEngine, Obj

CLASSES = [0, 1, 2, 3, 5, 7]  # person, bicycle, car, motorcycle, bus, truck

def analyze(src, dst, weights="yolov8n.pt"):
    model = YOLO(weights)  # per job, so tracker IDs never leak between videos
    cap = cv2.VideoCapture(src)
    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    size = (int(cap.get(3)), int(cap.get(4)))
    out = cv2.VideoWriter(dst, cv2.VideoWriter_fourcc(*"mp4v"), fps, size)
    engine, seen, n = NearMissEngine(), {}, 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        res = model.track(frame, persist=True, tracker="bytetrack.yaml",
                          classes=CLASSES, verbose=False)[0]
        objs = []
        if res.boxes.id is not None:
            for box, i, c in zip(res.boxes.xyxy.tolist(), res.boxes.id.int().tolist(),
                                 res.boxes.cls.int().tolist()):
                objs.append(Obj(i, model.names[c], tuple(box)))
                seen[i] = model.names[c]
        engine.update(n / fps, objs)
        out.write(res.plot())  # boxes, IDs, confidence
        n += 1
    cap.release()
    out.release()
    if n == 0:
        raise ValueError("No readable frames in video")
    return {"frames": n, "tracks": len(seen),
            "vehicles": sum(c != "person" for c in seen.values()),
            "persons": sum(c == "person" for c in seen.values()),
            "incidents": list(engine.incidents.values())}
