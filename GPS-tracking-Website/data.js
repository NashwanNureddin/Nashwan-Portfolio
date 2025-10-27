
        // Data storage
        let gpsDevices = JSON.parse(localStorage.getItem('gpsDevices')) || [];
        let locks = JSON.parse(localStorage.getItem('locks')) || [];

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function () {
            // Load initial data
            updateDashboard();
            renderGpsTable();
            renderLockTable();
            populateLockSelect();

            // Setup form event listeners
            document.getElementById('gpsForm').addEventListener('submit', addGpsDevice);
            document.getElementById('lockForm').addEventListener('submit', addLock);
        });

        // Page navigation
        function showPage(pageId) {
            document.querySelectorAll('.page').forEach(page => {
                page.classList.remove('active');
            });
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            document.getElementById(pageId).classList.add('active');
            event.target.classList.add('active');

            // Refresh data when switching to certain pages
            if (pageId === 'gpsDevices') {
                populateLockSelect();
            }
        }

        // GPS Devices Functions
        function addGpsDevice(event) {
            event.preventDefault();

            const deviceId = document.getElementById('deviceId').value;
            const imei = document.getElementById('imei').value;
            const status = document.getElementById('status').value;
            const lockSelect = document.getElementById('lockSelect');
            const assignedLock = document.getElementById('assignedLock').value || lockSelect.value;
            const dateDeployed = document.getElementById('dateDeployed').value;
            const dateReturned = document.getElementById('dateReturned').value;

            // Check if device ID already exists
            if (gpsDevices.some(device => device.id === deviceId)) {
                alert('Device ID already exists!');
                return;
            }

            // If a lock is assigned, update lock status
            if (assignedLock) {
                const lockIndex = locks.findIndex(lock => lock.id === assignedLock);
                if (lockIndex !== -1) {
                    locks[lockIndex].status = 'In Use';
                    locks[lockIndex].assignedTo = deviceId;
                    localStorage.setItem('locks', JSON.stringify(locks));
                } else {
                    // Create a new lock if it doesn't exist
                    locks.push({
                        id: assignedLock,
                        status: 'In Use',
                        dateAdded: new Date().toISOString().split('T')[0],
                        assignedTo: deviceId
                    });
                    localStorage.setItem('locks', JSON.stringify(locks));
                }
            }

            // Add new device
            gpsDevices.push({
                id: deviceId,
                imei: imei,
                status: status,
                assignedLock: assignedLock || '',
                dateDeployed: dateDeployed,
                dateReturned: dateReturned
            });

            // Save to localStorage
            localStorage.setItem('gpsDevices', JSON.stringify(gpsDevices));

            // Update UI
            renderGpsTable();
            renderLockTable();
            updateDashboard();
            populateLockSelect();

            // Reset form
            document.getElementById('gpsForm').reset();
        }

        function renderGpsTable() {
            const table = document.getElementById('gpsTable');
            table.innerHTML = '';

            gpsDevices.forEach(device => {
                const row = document.createElement('tr');

                let statusClass = '';
                if (device.status === 'Available') statusClass = 'badge-available';
                if (device.status === 'Deployed') statusClass = 'badge-deployed';
                if (device.status === 'Returned') statusClass = 'badge-returned';

                row.innerHTML = `
                    <td>${device.id}</td>
                    <td>${device.imei}</td>
                    <td><span class="badge ${statusClass}">${device.status}</span></td>
                    <td>${device.assignedLock || '-'}</td>
                    <td>${device.dateDeployed || '-'}</td>
                    <td>${device.dateReturned || '-'}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" onclick="editGpsDevice('${device.id}')"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteGpsDevice('${device.id}')"><i class="fas fa-trash"></i></button>
                    </td>
                `;

                table.appendChild(row);
            });
        }

        function editGpsDevice(deviceId) {
            const device = gpsDevices.find(d => d.id === deviceId);
            if (!device) return;

            // Fill form with device data
            document.getElementById('deviceId').value = device.id;
            document.getElementById('deviceId').disabled = true;
            document.getElementById('imei').value = device.imei;
            document.getElementById('status').value = device.status;
            document.getElementById('assignedLock').value = device.assignedLock || '';
            document.getElementById('dateDeployed').value = device.dateDeployed || '';
            document.getElementById('dateReturned').value = device.dateReturned || '';

            // Set the lock select if the assigned lock exists in locks
            const lockSelect = document.getElementById('lockSelect');
            if (device.assignedLock && locks.some(lock => lock.id === device.assignedLock)) {
                lockSelect.value = device.assignedLock;
            } else {
                lockSelect.value = '';
            }

            // Change button text
            document.querySelector('#gpsForm button').textContent = 'Update Device';

            // Remove previous event listener and add update listener
            document.getElementById('gpsForm').onsubmit = function (e) {
                e.preventDefault();
                updateGpsDevice(deviceId);
            };

            // Scroll to form
            document.getElementById('gpsForm').scrollIntoView();
        }

        function updateGpsDevice(deviceId) {
            const deviceIndex = gpsDevices.findIndex(d => d.id === deviceId);
            if (deviceIndex === -1) return;

            const lockSelect = document.getElementById('lockSelect');
            const assignedLock = document.getElementById('assignedLock').value || lockSelect.value;
            const previousLock = gpsDevices[deviceIndex].assignedLock;

            // If lock assignment changed, update the previous lock
            if (previousLock && previousLock !== assignedLock) {
                const previousLockIndex = locks.findIndex(lock => lock.id === previousLock);
                if (previousLockIndex !== -1) {
                    locks[previousLockIndex].status = 'Available';
                    locks[previousLockIndex].assignedTo = '';
                    localStorage.setItem('locks', JSON.stringify(locks));
                }
            }

            // If a new lock is assigned, update lock status
            if (assignedLock && assignedLock !== previousLock) {
                const lockIndex = locks.findIndex(lock => lock.id === assignedLock);
                if (lockIndex !== -1) {
                    locks[lockIndex].status = 'In Use';
                    locks[lockIndex].assignedTo = deviceId;
                    localStorage.setItem('locks', JSON.stringify(locks));
                } else {
                    // Create a new lock if it doesn't exist
                    locks.push({
                        id: assignedLock,
                        status: 'In Use',
                        dateAdded: new Date().toISOString().split('T')[0],
                        assignedTo: deviceId
                    });
                    localStorage.setItem('locks', JSON.stringify(locks));
                }
            }

            // Update device data
            gpsDevices[deviceIndex] = {
                id: deviceId,
                imei: document.getElementById('imei').value,
                status: document.getElementById('status').value,
                assignedLock: assignedLock || '',
                dateDeployed: document.getElementById('dateDeployed').value,
                dateReturned: document.getElementById('dateReturned').value
            };

            // Save to localStorage
            localStorage.setItem('gpsDevices', JSON.stringify(gpsDevices));

            // Update UI
            renderGpsTable();
            renderLockTable();
            updateDashboard();
            populateLockSelect();

            // Reset form
            document.getElementById('gpsForm').reset();
            document.getElementById('deviceId').disabled = false;
            document.querySelector('#gpsForm button').textContent = 'Add Device';

            // Restore original event listener
            document.getElementById('gpsForm').onsubmit = addGpsDevice;
        }

function deleteGpsDevice(deviceId) {
    if (confirm('Are you sure you want to delete this GPS device?')) {
        // Find the device first
        const deviceIndex = gpsDevices.findIndex(d => d.id === deviceId);
        if (deviceIndex === -1) return;

        const device = gpsDevices[deviceIndex];
        
        // Free up any assigned lock
        if (device.assignedLock) {
            const lockIndex = locks.findIndex(lock => lock.id === device.assignedLock);
            if (lockIndex !== -1) {
                locks[lockIndex].status = 'Available';
                locks[lockIndex].assignedTo = '';
                console.log(`Freed lock: ${device.assignedLock}`); // Debug log
            }
        }

        // Remove the device
        gpsDevices.splice(deviceIndex, 1);
        
        // Save to localStorage
        localStorage.setItem('gpsDevices', JSON.stringify(gpsDevices));
        localStorage.setItem('locks', JSON.stringify(locks));
        
        // Update UI
        renderGpsTable();
        renderLockTable();
        updateDashboard();
        populateLockSelect();
        
        console.log(`Deleted device: ${deviceId}`); // Debug log
    }
}
        function searchGpsDevices() {
            const searchTerm = document.getElementById('gpsSearch').value.toLowerCase();
            const filteredDevices = gpsDevices.filter(device =>
                device.id.toLowerCase().includes(searchTerm) ||
                device.imei.toLowerCase().includes(searchTerm) ||
                (device.assignedLock && device.assignedLock.toLowerCase().includes(searchTerm))
            );

            const table = document.getElementById('gpsTable');
            table.innerHTML = '';

            filteredDevices.forEach(device => {
                const row = document.createElement('tr');

                let statusClass = '';
                if (device.status === 'Available') statusClass = 'badge-available';
                if (device.status === 'Deployed') statusClass = 'badge-deployed';
                if (device.status === 'Returned') statusClass = 'badge-returned';

                row.innerHTML = `
                    <td>${device.id}</td>
                    <td>${device.imei}</td>
                    <td><span class="badge ${statusClass}">${device.status}</span></td>
                    <td>${device.assignedLock || '-'}</td>
                    <td>${device.dateDeployed || '-'}</td>
                    <td>${device.dateReturned || '-'}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" onclick="editGpsDevice('${device.id}')"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteGpsDevice('${device.id}')"><i class="fas fa-trash"></i></button>
                    </td>
                `;

                table.appendChild(row);
            });
        }

        // Locks Functions
        function addLock(event) {
            event.preventDefault();

            const lockId = document.getElementById('lockId').value;
            const status = document.getElementById('lockStatus').value;
            const dateAdded = document.getElementById('lockDateAdded').value;

            // Check if lock ID already exists
            if (locks.some(lock => lock.id === lockId)) {
                alert('Lock ID already exists!');
                return;
            }

            // Add new lock
            locks.push({
                id: lockId,
                status: status,
                dateAdded: dateAdded,
                assignedTo: ''
            });

            // Save to localStorage
            localStorage.setItem('locks', JSON.stringify(locks));

            // Update UI
            renderLockTable();
            updateDashboard();
            populateLockSelect();

            // Reset form
            document.getElementById('lockForm').reset();
        }

        function renderLockTable() {
            const table = document.getElementById('lockTable');
            table.innerHTML = '';

            locks.forEach(lock => {
                let statusClass = '';
                if (lock.status === 'Available') statusClass = 'badge-available';
                if (lock.status === 'In Use') statusClass = 'badge-deployed';
                if (lock.status === 'Retired') statusClass = 'badge-returned';

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${lock.id}</td>
                    <td><span class="badge ${statusClass}">${lock.status}</span></td>
                    <td>${lock.dateAdded}</td>
                    <td>${lock.assignedTo || '-'}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" onclick="editLock('${lock.id}')"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteLock('${lock.id}')"><i class="fas fa-trash"></i></button>
                    </td>
                `;

                table.appendChild(row);
            });
        }

        function editLock(lockId) {
            const lock = locks.find(l => l.id === lockId);
            if (!lock) return;

            // Fill form with lock data
            document.getElementById('lockId').value = lock.id;
            document.getElementById('lockId').disabled = true;
            document.getElementById('lockStatus').value = lock.status;
            document.getElementById('lockDateAdded').value = lock.dateAdded;

            // Change button text
            document.querySelector('#lockForm button').textContent = 'Update Lock';

            // Remove previous event listener and add update listener
            document.getElementById('lockForm').onsubmit = function (e) {
                e.preventDefault();
                updateLock(lockId);
            };

            // Scroll to form
            document.getElementById('lockForm').scrollIntoView();
        }

        function updateLock(lockId) {
            const lockIndex = locks.findIndex(l => l.id === lockId);
            if (lockIndex === -1) return;

            const newStatus = document.getElementById('lockStatus').value;

            // Update lock data
            locks[lockIndex] = {
                id: lockId,
                status: newStatus,
                dateAdded: document.getElementById('lockDateAdded').value,
                assignedTo: locks[lockIndex].assignedTo // Keep existing assignment unless status clears it
            };

            // If status changed to anything other than "In Use", free the GPS device
            if (newStatus !== 'In Use' && locks[lockIndex].assignedTo) {
                const deviceIndex = gpsDevices.findIndex(d => d.id === locks[lockIndex].assignedTo);
                if (deviceIndex !== -1) {
                    gpsDevices[deviceIndex].assignedLock = '';
                    gpsDevices[deviceIndex].status = 'Available'; // Optionally reset device status
                }
                locks[lockIndex].assignedTo = '';
                localStorage.setItem('gpsDevices', JSON.stringify(gpsDevices));
            }

            // Save updated lock list
            localStorage.setItem('locks', JSON.stringify(locks));

            // Refresh UI
            renderLockTable();
            renderGpsTable();
            updateDashboard();
            populateLockSelect();

            // Reset form
            document.getElementById('lockForm').reset();
            document.getElementById('lockId').disabled = false;
            document.querySelector('#lockForm button').textContent = 'Add Lock';
            document.getElementById('lockForm').onsubmit = addLock;
        }


        function deleteLock(lockId) {
            if (confirm('Are you sure you want to delete this lock?')) {
                // Remove lock assignment from any GPS device
                const deviceIndex = gpsDevices.findIndex(d => d.assignedLock === lockId);
                if (deviceIndex !== -1) {
                    gpsDevices[deviceIndex].assignedLock = '';
                    localStorage.setItem('gpsDevices', JSON.stringify(gpsDevices));
                }

                locks = locks.filter(lock => lock.id !== lockId);
                localStorage.setItem('locks', JSON.stringify(locks));
                renderLockTable();
                renderGpsTable();
                updateDashboard();
                populateLockSelect();
            }
        }

        function searchLocks() {
            const searchTerm = document.getElementById('lockSearch').value.toLowerCase();
            const filteredLocks = locks.filter(lock =>
                lock.id.toLowerCase().includes(searchTerm) ||
                (lock.assignedTo && lock.assignedTo.toLowerCase().includes(searchTerm))
            );

            const table = document.getElementById('lockTable');
            table.innerHTML = '';

            filteredLocks.forEach(lock => {
                let statusClass = '';
                if (lock.status === 'Available') statusClass = 'badge-available';
                if (lock.status === 'In Use') statusClass = 'badge-deployed';
                if (lock.status === 'Retired') statusClass = 'badge-returned';

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${lock.id}</td>
                    <td><span class="badge ${statusClass}">${lock.status}</span></td>
                    <td>${lock.dateAdded}</td>
                    <td>${lock.assignedTo || '-'}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary" onclick="editLock('${lock.id}')"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteLock('${lock.id}')"><i class="fas fa-trash"></i></button>
                    </td>
                `;

                table.appendChild(row);
            });
        }

        // Helper Functions
        function populateLockSelect() {
            const select = document.getElementById('lockSelect');
            select.innerHTML = '<option value="">Select a Lock</option>';

            const availableLocks = locks.filter(lock => lock.status === 'Available');
            availableLocks.forEach(lock => {
                const option = document.createElement('option');
                option.value = lock.id;
                option.textContent = lock.id;
                select.appendChild(option);
            });
        }

        function updateDashboard() {
            // Update GPS stats
            document.getElementById('totalGps').textContent = gpsDevices.length;

            const deployedGps = gpsDevices.filter(device => device.status === 'Deployed').length;
            document.getElementById('deployedGps').textContent = deployedGps;

            const returnedGps = gpsDevices.filter(device => device.status === 'Returned').length;
            document.getElementById('returnedGps').textContent = returnedGps;

            // Update locks stats
            document.getElementById('locksUsed').textContent = locks.length;

            // Update trend
            const trendPercentage = gpsDevices.length > 0 ? Math.round((deployedGps / gpsDevices.length) * 100) : 0;
            document.getElementById('gpsTrend').textContent = `${trendPercentage}% of devices deployed`;

            // Update recent GPS table
            const recentGpsTable = document.getElementById('recentGpsTable');
            recentGpsTable.innerHTML = '';

            const recentGps = gpsDevices.slice(-5);
            recentGps.forEach(device => {
                const row = document.createElement('tr');

                let statusClass = '';
                if (device.status === 'Available') statusClass = 'badge-available';
                if (device.status === 'Deployed') statusClass = 'badge-deployed';
                if (device.status === 'Returned') statusClass = 'badge-returned';

                row.innerHTML = `
                    <td>${device.id}</td>
                    <td>${device.imei}</td>
                    <td><span class="badge ${statusClass}">${device.status}</span></td>
                    <td>${device.assignedLock || '-'}</td>
                    <td>${device.dateDeployed || '-'}</td>
                `;

                recentGpsTable.appendChild(row);
            });
        };