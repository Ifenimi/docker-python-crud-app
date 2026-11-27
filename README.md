# Record Atlas

Record Atlas is a small FastAPI app for browsing a curated collection of remarkable Guinness World Records. Search by record, record holder, or location; filter by category; or reveal a random record. The descriptions are original summaries, and this independent demo is not affiliated with Guinness World Records.

## What this project covers

This project is part of my DevOps learning journey: taking an application from source code to a running container, then inspecting and managing that container with Docker.

The app and its Docker image demonstrate how to:

- Build a Python web API and a browser-based interface.
- Package the application and its data into a Docker image.
- Publish the app port from a container to the host.
- Inspect local images and running or stopped containers.
- Pull and run images from Docker Hub.
- Read container startup output and notice errors in Docker commands.

Containerizing an app is useful because it packages the runtime and application together, making it easier to run consistently without manually installing the app's Python dependencies on each host. Port mapping makes the service reachable from the host, while container inspection commands help with basic operations and troubleshooting.

## Application features

- Search records by title, holder, achievement, year, location, or description.
- Filter records by category.
- Request a random record, optionally filtered by category.
- Browse the interactive API documentation at `/docs`.

The app uses a small bundled JSON dataset; it does not connect to a database. The WordPress and MySQL containers mentioned in the Docker practice notes below were separate exercises, not dependencies of Record Atlas.

## Dockerfile walkthrough

The [Dockerfile](Dockerfile) describes how the app image is assembled:

1. Starts with the slim Python 3.12 base image.
2. Sets `/app` as the working directory.
3. Installs the packages listed in `requirements.txt`.
4. Copies the complete `app` package, including its Python module, static UI, and record data.
5. Declares port `8000` and starts Uvicorn listening on all container interfaces.

The dependency manifest is copied and installed before application files. This lets Docker reuse the dependency-installation layer when only app code changes.

## Build and run Record Atlas

The screenshots show this image tag being built and run:

```bash
docker build -t ifenimi/guiness-records .
docker run -p 8000:8000 ifenimi/guiness-records:latest
```

The image name shown in the screenshots is `ifenimi/guiness-records` (with that spelling). Docker image tags are labels; you can choose a different name when building.

The `docker run` command above runs in the foreground and prints the Uvicorn startup logs. Open [http://localhost:8000](http://localhost:8000) to use the app, or [http://localhost:8000/docs](http://localhost:8000/docs) to try the API. Press `Ctrl+C` in the terminal to stop the foreground container.

To run it in the background with an explicit container name instead:

```bash
docker run -d --name record-atlas -p 8000:8000 ifenimi/guiness-records:latest
```

## Docker commands from the practice

The screenshots document these commands and workflows:

```bash
# Build the app image from the Dockerfile in the current directory
docker build -t ifenimi/guiness-records .

# Run the app and map host port 8000 to container port 8000
docker run -p 8000:8000 ifenimi/guiness-records:latest

# List images stored locally
docker images

# List running containers
docker ps

# List all containers, including stopped ones
docker ps -a

# Download an image from Docker Hub
docker pull wordpress

# Remove an image tag (the screenshot used the force option)
docker rmi --force mysql:latest
```

The MySQL exercise initially failed because the port option was entered with an invalid host-port value (`-3306:3306`). The valid port-publishing form is `HOST_PORT:CONTAINER_PORT`; for example, use `-p 3306:3306`. The example password shown during the local exercise is not suitable for real use—use a unique secret and do not commit it to source control.

### Useful inspection and monitoring

These are useful follow-up commands for managing the app container:

```bash
# Show the app container's startup output
docker logs -f record-atlas

# Show live CPU, memory, network, and block I/O usage
docker stats record-atlas

# Stop and remove the named app container
docker stop record-atlas
docker rm record-atlas
```

`docker stats` is an interactive live view; press `Ctrl+C` to exit. If you ran the foreground command instead of the named background command, find its container name or ID with `docker ps` before using `docker logs` or `docker stats`.

## What I learned

- **Images and containers are different:** an image is the packaged template; a container is an instance created from it.
- **Build context matters:** `docker build -t ... .` sends the current directory to the Docker build, subject to `.dockerignore`.
- **Port publishing connects host and container:** `-p 8000:8000` maps host port 8000 to the app's container port 8000.
- **Container state is inspectable:** `docker ps` shows running containers, while `docker ps -a` also reveals stopped containers and their exit status.
- **Images can be downloaded or built:** `docker pull` fetches an image from a registry; `docker build` creates an image from a Dockerfile.
- **Small syntax errors matter:** Docker validates port mappings, so the host-to-container format must be correct.
- **Operational follow-through is part of containerization:** logs and resource statistics help diagnose startup and runtime behavior.

## Screenshots

The project screenshots include the app image build, the running web interface, and Docker image/container inspection:

![Docker image build output](screenshots/image1.png)

![Record Atlas running in the browser](screenshots/image4.png)

![Docker images and running containers](screenshots/image6.png)

The separate WordPress container practice is also visible in [this screenshot](screenshots/image9.png). These screenshots are learning notes; the commands and current app configuration in this README are the reference for running Record Atlas.

## Run locally without Docker

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## API

- `GET /api/records?search=bolt&category=Sport&limit=10` — search and filter the collection
- `GET /api/records/random` — get a random record
- `GET /api/records/random?category=Animals&exclude_id=tallest-dog-ever` — get a random record in a category, optionally excluding the last result
- `GET /api/categories` — list available categories
